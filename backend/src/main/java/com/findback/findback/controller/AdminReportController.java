package com.findback.findback.controller;

import com.findback.findback.dto.AdminReportSummaryDto;
import com.findback.findback.entity.FoundReport;
import com.findback.findback.entity.LostReport;
import com.findback.findback.repository.FoundReportRepository;
import com.findback.findback.repository.LostReportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/reports")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminReportController {

    @Autowired
    private LostReportRepository lostReportRepository;

    @Autowired
    private FoundReportRepository foundReportRepository;

    @GetMapping("/lost/search")
    public ResponseEntity<List<AdminReportSummaryDto>> searchLostReports(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String documentType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate
    ) {
        List<AdminReportSummaryDto> results = lostReportRepository.findAll().stream()
                .map(this::toSummaryDto)
                .filter(dto -> matchesFilters(dto, keyword, documentType, status, location, fromDate, toDate))
                .sorted(Comparator.comparing(AdminReportSummaryDto::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());

        return ResponseEntity.ok(results);
    }

    @GetMapping("/found/search")
    public ResponseEntity<List<AdminReportSummaryDto>> searchFoundReports(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String documentType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate
    ) {
        List<AdminReportSummaryDto> results = foundReportRepository.findAll().stream()
                .map(this::toSummaryDto)
                .filter(dto -> matchesFilters(dto, keyword, documentType, status, location, fromDate, toDate))
                .sorted(Comparator.comparing(AdminReportSummaryDto::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());

        return ResponseEntity.ok(results);
    }

    @GetMapping("/search")
    public ResponseEntity<List<AdminReportSummaryDto>> searchAllReports(
            @RequestParam(required = false) String type, // "LOST", "FOUND", or empty for both
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String documentType,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate
    ) {
        List<AdminReportSummaryDto> combined = new ArrayList<>();

        if (type == null || type.isBlank() || type.equalsIgnoreCase("LOST")) {
            lostReportRepository.findAll().stream()
                    .map(this::toSummaryDto)
                    .forEach(combined::add);
        }

        if (type == null || type.isBlank() || type.equalsIgnoreCase("FOUND")) {
            foundReportRepository.findAll().stream()
                    .map(this::toSummaryDto)
                    .forEach(combined::add);
        }

        List<AdminReportSummaryDto> filtered = combined.stream()
                .filter(dto -> matchesFilters(dto, keyword, documentType, status, location, fromDate, toDate))
                .sorted(Comparator.comparing(AdminReportSummaryDto::getCreatedAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());

        return ResponseEntity.ok(filtered);
    }

    @PutMapping("/{type}/{id}/status")
    public ResponseEntity<?> updateReportStatus(
            @PathVariable String type,
            @PathVariable Integer id,
            @RequestBody Map<String, String> body
    ) {
        String newStatus = body.get("status");
        if (newStatus == null || newStatus.isBlank()) {
            return ResponseEntity.badRequest().body("Status is required");
        }

        if (type.equalsIgnoreCase("lost")) {
            Optional<LostReport> opt = lostReportRepository.findById(id);
            if (opt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Lost report not found");
            }
            LostReport report = opt.get();
            report.setStatus(newStatus.trim().toLowerCase());
            lostReportRepository.save(report);
            return ResponseEntity.ok(toSummaryDto(report));
        }

        if (type.equalsIgnoreCase("found")) {
            Optional<FoundReport> opt = foundReportRepository.findById(id);
            if (opt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Found report not found");
            }
            FoundReport report = opt.get();
            report.setStatus(newStatus.trim().toLowerCase());
            foundReportRepository.save(report);
            return ResponseEntity.ok(toSummaryDto(report));
        }

        return ResponseEntity.badRequest().body("Invalid report type. Use 'lost' or 'found'.");
    }

    private AdminReportSummaryDto toSummaryDto(LostReport r) {
        AdminReportSummaryDto dto = new AdminReportSummaryDto();
        dto.setReportId(r.getLostReportId());
        dto.setReportType("LOST");
        dto.setDocumentType(r.getDocumentType());
        dto.setDocumentName(r.getDocumentName());
        dto.setDescription(r.getDescription());
        dto.setEventDate(r.getLostDate());
        dto.setLocation(r.getLostLocation());
        dto.setStatus(r.getStatus());
        dto.setCreatedAt(r.getCreatedAt());
        if (r.getUser() != null) {
            dto.setReportedByName(r.getUser().getName());
            dto.setReportedByEmail(r.getUser().getEmail());
        }
        return dto;
    }

    private AdminReportSummaryDto toSummaryDto(FoundReport r) {
        AdminReportSummaryDto dto = new AdminReportSummaryDto();
        dto.setReportId(r.getFoundReportId());
        dto.setReportType("FOUND");
        dto.setDocumentType(r.getDocumentType());
        dto.setDocumentName(r.getDocumentName());
        dto.setDescription(r.getDescription());
        dto.setEventDate(r.getFoundDate());
        dto.setLocation(r.getFoundLocation());
        dto.setStatus(r.getStatus());
        dto.setCreatedAt(r.getCreatedAt());
        if (r.getUser() != null) {
            dto.setReportedByName(r.getUser().getName());
            dto.setReportedByEmail(r.getUser().getEmail());
        }
        return dto;
    }

    private boolean matchesFilters(
            AdminReportSummaryDto dto,
            String keyword,
            String documentType,
            String status,
            String location,
            LocalDate fromDate,
            LocalDate toDate
    ) {
        if (keyword != null && !keyword.isBlank()) {
            String kw = keyword.toLowerCase();
            boolean inName = dto.getDocumentName() != null && dto.getDocumentName().toLowerCase().contains(kw);
            boolean inDesc = dto.getDescription() != null && dto.getDescription().toLowerCase().contains(kw);
            boolean inType = dto.getDocumentType() != null && dto.getDocumentType().toLowerCase().contains(kw);
            boolean inLoc = dto.getLocation() != null && dto.getLocation().toLowerCase().contains(kw);
            if (!inName && !inDesc && !inType && !inLoc) return false;
        }
        if (documentType != null && !documentType.isBlank()
                && (dto.getDocumentType() == null || !dto.getDocumentType().equalsIgnoreCase(documentType))) {
            return false;
        }
        if (status != null && !status.isBlank()
                && (dto.getStatus() == null || !dto.getStatus().equalsIgnoreCase(status))) {
            return false;
        }
        if (location != null && !location.isBlank()
                && (dto.getLocation() == null || !dto.getLocation().toLowerCase().contains(location.toLowerCase()))) {
            return false;
        }
        if (fromDate != null && dto.getEventDate() != null && dto.getEventDate().isBefore(fromDate)) {
            return false;
        }
        if (toDate != null && dto.getEventDate() != null && dto.getEventDate().isAfter(toDate)) {
            return false;
        }
        return true;
    }
}