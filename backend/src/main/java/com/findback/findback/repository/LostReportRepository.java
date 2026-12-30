package com.findback.findback.repository;

import com.findback.findback.entity.LostReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LostReportRepository extends JpaRepository<LostReport, Integer> {
    List<LostReport> findByUser_UserIdOrderByCreatedAtDesc(Integer userId);
    List<LostReport> findByUser_UserIdOrderByLostDateDesc(Integer userId);
}
