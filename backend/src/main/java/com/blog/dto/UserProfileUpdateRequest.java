package com.blog.dto;

import lombok.Data;

@Data
public class UserProfileUpdateRequest {
    private String displayName;
    private String bio;
    private String avatarUrl;
}
