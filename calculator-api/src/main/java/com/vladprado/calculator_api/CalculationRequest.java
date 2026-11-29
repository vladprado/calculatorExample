package com.vladprado.calculator_api;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record CalculationRequest(
		@NotNull(message = "left is required") BigDecimal left,
		BigDecimal right) {
}
