package com.findback.findback.controller;

import com.findback.findback.entity.MatchSuggestion;
import com.findback.findback.service.OpenAiMatchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/matches")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminMatchController {

    @Autowired
    private OpenAiMatchService openAiMatchService;

    @PostMapping("/generate")
    public ResponseEntity generateMatches() {
        List<MatchSuggestion> generated = openAiMatchService.generateMatches();

        Map<String, Object> response = new HashMap<>();
        response.put("message", "AI match check completed.");
        response.put("newMatchesCount", generated.size());

        return ResponseEntity.ok(response);
    }
}