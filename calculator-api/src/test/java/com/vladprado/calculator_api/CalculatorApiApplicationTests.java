package com.vladprado.calculator_api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class CalculatorApiApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void calculatesThroughTheRestApi() throws Exception {
		mockMvc.perform(post("/api/calculator/add")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"left": 2.5, "right": 1.5}
								"""))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.operation").value("add"))
				.andExpect(jsonPath("$.result").value(4));
	}

	@Test
	void returnsAUsefulClientErrorForDivisionByZero() throws Exception {
		mockMvc.perform(post("/api/calculator/divide")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"left": 5, "right": 0}
								"""))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.message").value("Cannot divide by zero"));
	}

	@Test
	void validatesRequiredRequestFields() throws Exception {
		mockMvc.perform(post("/api/calculator/add")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"right": 1}
								"""))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.message").value("left is required"));
	}
}
