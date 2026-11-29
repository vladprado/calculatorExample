package com.vladprado.calculator_api;

import java.math.BigDecimal;
import java.math.MathContext;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;

@Service
public class CalculatorService {

	private static final MathContext MATH_CONTEXT = MathContext.DECIMAL128;
	private static final BigDecimal ONE_HUNDRED = BigDecimal.valueOf(100);
	private static final int MAX_ABSOLUTE_EXPONENT = 1_000;

	public CalculationResponse calculate(String operationName, CalculationRequest request) {
		Operation operation;
		try {
			operation = Operation.valueOf(operationName.toUpperCase(Locale.ROOT));
		} catch (IllegalArgumentException exception) {
			throw new IllegalArgumentException("Unsupported operation: " + operationName);
		}

		BigDecimal left = request.left();
		BigDecimal right = request.right();
		BigDecimal result = switch (operation) {
			case ADD -> left.add(requireRight(right));
			case SUBTRACT -> left.subtract(requireRight(right));
			case MULTIPLY -> left.multiply(requireRight(right));
			case DIVIDE -> divide(left, requireRight(right));
			case POWER -> power(left, requireRight(right));
			case SQRT -> squareRoot(left, right);
			case PERCENTAGE -> left.multiply(requireRight(right))
					.divide(ONE_HUNDRED, MATH_CONTEXT);
		};

		List<BigDecimal> operands = right == null ? List.of(left) : List.of(left, right);
		return new CalculationResponse(operation.name().toLowerCase(Locale.ROOT), operands, result);
	}

	private BigDecimal requireRight(BigDecimal right) {
		if (right == null) {
			throw new IllegalArgumentException("right is required for this operation");
		}
		return right;
	}

	private BigDecimal divide(BigDecimal left, BigDecimal right) {
		if (right.signum() == 0) {
			throw new IllegalArgumentException("Cannot divide by zero");
		}
		return left.divide(right, MATH_CONTEXT);
	}

	private BigDecimal power(BigDecimal base, BigDecimal exponentValue) {
		int exponent;
		try {
			exponent = exponentValue.intValueExact();
		} catch (ArithmeticException exception) {
			throw new IllegalArgumentException("Exponent must be a whole number");
		}
		if (exponent < -MAX_ABSOLUTE_EXPONENT || exponent > MAX_ABSOLUTE_EXPONENT) {
			throw new IllegalArgumentException("Exponent must be between -1000 and 1000");
		}
		if (exponent < 0 && base.signum() == 0) {
			throw new IllegalArgumentException("Zero cannot be raised to a negative exponent");
		}

		BigDecimal result = base.pow(Math.abs(exponent), MATH_CONTEXT);
		return exponent < 0 ? BigDecimal.ONE.divide(result, MATH_CONTEXT) : result;
	}

	private BigDecimal squareRoot(BigDecimal value, BigDecimal right) {
		if (right != null) {
			throw new IllegalArgumentException("sqrt accepts only the left operand");
		}
		if (value.signum() < 0) {
			throw new IllegalArgumentException("Cannot take the square root of a negative number");
		}
		return value.sqrt(MATH_CONTEXT);
	}

	private enum Operation {
		ADD,
		SUBTRACT,
		MULTIPLY,
		DIVIDE,
		POWER,
		SQRT,
		PERCENTAGE
	}
}
