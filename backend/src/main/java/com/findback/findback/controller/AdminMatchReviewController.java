package com.findback.findback.controller;

import com.findback.findback.dto.MatchSuggestionResponseDto;
import com.findback.findback.entity.FoundReport;
import com.findback.findback.entity.LostReport;
import com.findback.findback.entity.MatchSuggestion;
import com.findback.findback.repository.MatchSuggestionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/matches")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminMatchReviewController {

    @Autowired
    private MatchSuggestionRepository matchSuggestionRepository;

    @GetMapping
    public ResponseEntity<List<MatchSuggestionResponseDto>> getMatches(
            @RequestParam(required = false) String status
    ) {
        List<MatchSuggestion> suggestions = matchSuggestionRepository.findAll();
        if (status != null && !status.isBlank()) {
            String filter = status.trim().toUpperCase();
            suggestions = suggestions.stream()
                    .filter(m -> m.getStatus() != null && m.getStatus().equalsIgnoreCase(filter))
                    .collect(Collectors.toList());
        }
        List<MatchSuggestionResponseDto> response = suggestions.stream()
                .map(this::toDto)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/review")
    public ResponseEntity<?> reviewMatch(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        String newStatus = body.get("status");
        if (newStatus == null || newStatus.isBlank()) {
            return ResponseEntity.badRequest().body("Status is required.");
        }

        String normalized = newStatus.trim().toUpperCase();
        if (!normalized.equals("APPROVED") && !normalized.equals("REJECTED")) {
            return ResponseEntity.badRequest().body("Status must be APPROVED or REJECTED.");
        }

        Optional<MatchSuggestion> opt = matchSuggestionRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Match suggestion not found.");
        }

        MatchSuggestion suggestion = opt.get();
        suggestion.setStatus(normalized);
        matchSuggestionRepository.save(suggestion);

        return ResponseEntity.ok(toDto(suggestion));
    }

    private MatchSuggestionResponseDto toDto(MatchSuggestion m) {
        MatchSuggestionResponseDto dto = new MatchSuggestionResponseDto();
        dto.setMatchId(m.getMatchId() != null ? m.getMatchId().longValue() : null);
        dto.setMatchScore(m.getMatchScore());
        dto.setExplanation(m.getExplanation());
        dto.setStatus(m.getStatus());
        dto.setCreatedAt(m.getCreatedAt());

        LostReport lost = m.getLostReport();
        if (lost != null) {
            dto.setLostReportId(lost.getLostReportId());
            dto.setLostDocumentType(lost.getDocumentType());
            dto.setLostDocumentName(lost.getDocumentName());
            dto.setLostDescription(lost.getDescription());
            dto.setLostDate(lost.getLostDate());
            dto.setLostLocation(lost.getLostLocation());
            if (lost.getUser() != null) {
                dto.setLostReporterName(lost.getUser().getName());
                dto.setLostReporterEmail(lost.getUser().getEmail());
            }
        }

        FoundReport found = m.getFoundReport();
        if (found != null) {
            dto.setFoundReportId(found.getFoundReportId());
            dto.setFoundDocumentType(found.getDocumentType());
            dto.setFoundDocumentName(found.getDocumentName());
            dto.setFoundDescription(found.getDescription());
            dto.setFoundDate(found.getFoundDate());
            dto.setFoundLocation(found.getFoundLocation());
            if (found.getUser() != null) {
                dto.setFoundReporterName(found.getUser().getName());
                dto.setFoundReporterEmail(found.getUser().getEmail());
            }
        }

        return dto;
    }
}