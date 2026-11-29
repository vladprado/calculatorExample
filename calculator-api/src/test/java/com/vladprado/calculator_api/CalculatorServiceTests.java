package com.vladprado.calculator_api;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class CalculatorServiceTests {

	private final CalculatorService calculatorService = new CalculatorService();

	@Test
	void performsBasicArithmetic() {
		assertResult("add", "3.25", "2.5", "5.75");
		assertResult("subtract", "3.25", "2.5", "0.75");
		assertResult("multiply", "3.25", "2", "6.50");
		assertResult("divide", "5", "2", "2.5");
	}

	@Test
	void performsAdvancedOperations() {
		assertResult("power", "2", "-3", "0.125");
		assertResult("percentage", "200", "15", "30");
		assertEquals(new BigDecimal("3"), calculate("sqrt", "9", null).result());
	}

	@Test
	void rejectsInvalidOperandsAndOperations() {
		assertThrows(IllegalArgumentException.class, () -> calculate("divide", "1", "0"));
		assertThrows(IllegalArgumentException.class, () -> calculate("sqrt", "-1", null));
		assertThrows(IllegalArgumentException.class, () -> calculate("sqrt", "4", "2"));
		assertThrows(IllegalArgumentException.class, () -> calculate("add", "1", null));
		assertThrows(IllegalArgumentException.class, () -> calculate("power", "2", "1.5"));
		assertThrows(IllegalArgumentException.class, () -> calculate("unknown", "1", "2"));
	}

	private void assertResult(String operation, String left, String right, String expected) {
		assertEquals(new BigDecimal(expected), calculate(operation, left, right).result());
	}

	private CalculationResponse calculate(String operation, String left, String right) {
		return calculatorService.calculate(operation, new CalculationRequest(
				new BigDecimal(left),
				right == null ? null : new BigDecimal(right)));
	}
}
