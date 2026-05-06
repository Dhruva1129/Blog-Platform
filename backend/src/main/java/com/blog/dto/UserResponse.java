package com.blog.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserResponse {
    private String id;
    private String username;
    private String email;
    private String displayName;
    private String bio;
    private String avatarUrl;
    private LocalDateTime createdAt;
}
