package com.blog.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CommentResponse {
    private String id;
    private String content;
    private String postId;
    private String authorId;
    private String authorUsername;
    private String authorDisplayName;
    private LocalDateTime createdAt;
}
