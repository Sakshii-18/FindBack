package com.findback.findback.repository;

import com.findback.findback.entity.FoundReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FoundReportRepository extends JpaRepository<FoundReport, Integer> {
    List<FoundReport> findByUser_UserIdOrderByCreatedAtDesc(Integer userId);
}