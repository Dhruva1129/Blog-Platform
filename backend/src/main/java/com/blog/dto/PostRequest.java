package com.blog.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class PostRequest {
    @NotBlank @Size(max = 200)
    private String title;

    @NotBlank
    private String content;

    private List<String> tags;
    private String status; // "DRAFT" or "PUBLISHED"
}
