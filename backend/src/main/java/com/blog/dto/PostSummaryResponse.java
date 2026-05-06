package com.blog.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class PostSummaryResponse {
    private String id;
    private String title;
    private String excerpt;
    private String slug;
    private String status;
    private String authorId;
    private String authorUsername;
    private String authorDisplayName;
    private List<String> tags;
    private LocalDateTime createdAt;
    private LocalDateTime publishedAt;
    private long commentCount;
}
