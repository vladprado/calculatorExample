package com.vladprado.calculator_api;

import java.math.BigDecimal;
import java.util.List;

public record CalculationResponse(String operation, List<BigDecimal> operands, BigDecimal result) {
}
