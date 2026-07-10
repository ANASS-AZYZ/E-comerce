package com.example.demo;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;

@RestController
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
}) // Bach React i-9der i-hadar m3ah mn b3d
public class TestController {

    @GetMapping("/api/hello")
    public String sayHello() {
        return "Salam Anass! Backend Spring Boot khdam mzyan m3a MySQL.";
    }
}
