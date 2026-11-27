package com.duewise.ai.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaForwardingController {

    @GetMapping(value = { "/", "/customer", "/bank", "/evaluation" })
    public String forwardSpaRoutes() {
        return "forward:/index.html";
    }
}
