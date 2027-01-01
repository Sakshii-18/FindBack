package com.findback.findback.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.findback.findback.entity.FoundReport;
import com.findback.findback.entity.LostReport;
import com.findback.findback.entity.MatchSuggestion;
import com.findback.findback.repository.FoundReportRepository;
import com.findback.findback.repository.LostReportRepository;
import com.findback.findback.repository.MatchSuggestionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class OpenAiMatchService {

    @Value("${openai.api.key:}")
    private String openAiApiKey;

    @Value("${openai.api.model:gpt-4o-mini}")
    private String openAiModel;

    @Autowired
    private LostReportRepository lostReportRepository;

    @Autowired
    private FoundReportRepository foundReportRepository;

    @Autowired
    private MatchSuggestionRepository matchSuggestionRepository;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<MatchSuggestion> generateMatches() {
        if (openAiApiKey == null || openAiApiKey.isBlank()) {
            throw new IllegalStateException("OPENAI_API_KEY is not set in the environment.");
        }

        List<LostReport> openLost = lostReportRepository.findAll().stream()
                .filter(r -> r.getStatus() == null || r.getStatus().equalsIgnoreCase("open"))
                .toList();

        List<FoundReport> openFound = foundReportRepository.findAll().stream()
                .filter(r -> r.getStatus() == null || r.getStatus().equalsIgnoreCase("open"))
                .toList();

        List<MatchSuggestion> newlyCreated = new ArrayList<>();

        for (LostReport lost : openLost) {
            for (FoundReport found : openFound) {
                // Skip if this pair already exists in match_suggestions
                if (matchSuggestionRepository.existsByLostReport_LostReportIdAndFoundReport_FoundReportId(
                        lost.getLostReportId(), found.getFoundReportId())) {
                    continue;
                }

                // Compare reports via OpenAI (no user PII or document numbers sent)
                Map<String, Object> result = compareWithOpenAi(lost, found);
                if (result == null) continue;

                double score = ((Number) result.getOrDefault("matchScore", 0)).doubleValue();
                String explanation = String.valueOf(result.getOrDefault("explanation", ""));

                // Save only meaningful suggestions (threshold >= 50)
                if (score >= 50.0) {
                    MatchSuggestion suggestion = new MatchSuggestion();
                    suggestion.setLostReport(lost);
                    suggestion.setFoundReport(found);
                    suggestion.setMatchScore((int) Math.round(score));
                    suggestion.setExplanation(explanation);
                    suggestion.setStatus("PENDING");
                    newlyCreated.add(matchSuggestionRepository.save(suggestion));
                }
            }
        }

        return newlyCreated;
    }

    private Map<String, Object> compareWithOpenAi(LostReport lost, FoundReport found) {
        String prompt = String.format(
                "Compare these two lost and found document reports and estimate how likely they refer to the same physical document.\n\n" +
                "LOST REPORT:\n- Document Type: %s\n- Document Name: %s\n- Description: %s\n- Location: %s\n- Date: %s\n\n" +
                "FOUND REPORT:\n- Document Type: %s\n- Document Name: %s\n- Description: %s\n- Location: %s\n- Date: %s\n\n" +
                "Respond ONLY with valid JSON in this exact format:\n" +
                "{\"matchScore\": <number 0-100>, \"explanation\": \"<brief 1-sentence reason>\"}",
                safe(lost.getDocumentType()), safe(lost.getDocumentName()), safe(lost.getDescription()),
                safe(lost.getLostLocation()), lost.getLostDate(),
                safe(found.getDocumentType()), safe(found.getDocumentName()), safe(found.getDescription()),
                safe(found.getFoundLocation()), found.getFoundDate()
        );

        String url = "https://api.openai.com/v1/chat/completions";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(openAiApiKey);

        Map<String, Object> body = new HashMap<>();
        body.put("model", openAiModel);
        body.put("temperature", 0.2);
        body.put("response_format", Map.of("type", "json_object"));
        body.put("messages", List.of(
                Map.of("role", "system", "content", "You are a helpful assistant that compares lost and found document reports and outputs JSON only."),
                Map.of("role", "user", "content", prompt)
        ));

        HttpEntity entity = new HttpEntity(body, headers);

        try {
            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, entity, String.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                JsonNode root = objectMapper.readTree(response.getBody());
                String content = root.path("choices").get(0).path("message").path("content").asText();
                JsonNode parsed = objectMapper.readTree(content);

                Map<String, Object> out = new HashMap<>();
                out.put("matchScore", parsed.path("matchScore").asDouble(0));
                out.put("explanation", parsed.path("explanation").asText(""));
                return out;
            }
       } catch (Exception e) {
    System.err.println("OpenAI unavailable (" + e.getMessage() + "), using local fallback scoring.");
    
}
return fallbackMatch(lost, found);
    }

    private String safe(String val) {
        return val == null || val.isBlank() ? "N/A" : val;
    }

    private Map<String, Object> fallbackMatch(LostReport lost, FoundReport found) {
        int score = 0;
        List<String> reasons = new ArrayList<>();

        String lType = safe(lost.getDocumentType()).toLowerCase();
        String fType = safe(found.getDocumentType()).toLowerCase();
        if (!lType.equals("n/a") && lType.equals(fType)) {
            score += 35;
            reasons.add("same document type");
        }

        // Compare document name words (handles "clg" vs "college")
        int nameOverlap = countSharedWords(lost.getDocumentName(), found.getDocumentName(), 2);
        if (nameOverlap > 0) {
            score += Math.min(35, nameOverlap * 12);
            reasons.add("matching document name keywords");
        }

        // Compare location words (ignores commas/punctuation)
        int locOverlap = countSharedWords(lost.getLostLocation(), found.getFoundLocation(), 1);
        if (locOverlap > 0) {
            score += Math.min(15, locOverlap * 5);
            reasons.add("similar location");
        }

        // Compare description words
        int descOverlap = countSharedWords(lost.getDescription(), found.getDescription(), 3);
        if (descOverlap > 0) {
            score += Math.min(15, descOverlap * 5);
            reasons.add("shared description keywords");
        }

        score = Math.min(100, score);
        String explanation = reasons.isEmpty()
                ? "Low similarity between reports."
                : "Potential match based on " + String.join(", ", reasons) + ".";

        Map<String, Object> out = new HashMap<>();
        out.put("matchScore", score);
        out.put("explanation", explanation);
        return out;
    }

    private int countSharedWords(String a, String b, int minLen) {
        Set<String> w1 = new HashSet<>(Arrays.asList(safe(a).toLowerCase().split("\\W+")));
        Set<String> w2 = new HashSet<>(Arrays.asList(safe(b).toLowerCase().split("\\W+")));
        w1.removeIf(w -> w.length() < minLen || w.equals("n/a"));
        w2.removeIf(w -> w.length() < minLen || w.equals("n/a"));
        w1.retainAll(w2);
        return w1.size();
    }
}