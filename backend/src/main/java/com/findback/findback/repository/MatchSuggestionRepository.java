package com.findback.findback.repository;

import com.findback.findback.entity.MatchSuggestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MatchSuggestionRepository extends JpaRepository<MatchSuggestion, Long> {
    boolean existsByLostReport_LostReportIdAndFoundReport_FoundReportId(Integer lostReportId, Integer foundReportId);
    List<MatchSuggestion> findByStatusOrderByMatchScoreDesc(String status);
}