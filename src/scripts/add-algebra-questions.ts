import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Question, QuestionDocument } from '../database/schemas/question.schema';
import { Section, SectionDocument } from '../database/schemas/section.schema';
import { Types } from 'mongoose';
import { Difficulty } from '../database/schemas/question.schema';

interface QuestionData {
  questionText: string;
  options: Array<{ id: number; text: string }>;
  correctOptionId: number;
  marks?: number;
  negativeMarks?: number;
  difficulty?: Difficulty;
}

// Algebra Questions
const algebraQuestions: QuestionData[] = [
  {
    questionText: "If x + 5 = 12, what is the value of x?",
    options: [
      { id: 1, text: "5" },
      { id: 2, text: "7" },
      { id: 3, text: "17" },
      { id: 4, text: "12" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "Simplify: 2x + 3x - x",
    options: [
      { id: 1, text: "4x" },
      { id: 2, text: "5x" },
      { id: 3, text: "6x" },
      { id: 4, text: "x" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "If 3y - 7 = 14, what is y?",
    options: [
      { id: 1, text: "5" },
      { id: 2, text: "7" },
      { id: 3, text: "9" },
      { id: 4, text: "21" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the value of x in the equation: 2x + 8 = 20?",
    options: [
      { id: 1, text: "4" },
      { id: 2, text: "6" },
      { id: 3, text: "8" },
      { id: 4, text: "12" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "Expand: (x + 3)(x + 2)",
    options: [
      { id: 1, text: "x² + 5x + 6" },
      { id: 2, text: "x² + 6x + 5" },
      { id: 3, text: "x² + 5x + 5" },
      { id: 4, text: "x² + 6x + 6" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "If x² - 9 = 0, what are the values of x?",
    options: [
      { id: 1, text: "x = 3 only" },
      { id: 2, text: "x = -3 only" },
      { id: 3, text: "x = 3 or x = -3" },
      { id: 4, text: "x = 9 or x = -9" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "Solve for x: 5x - 3 = 2x + 12",
    options: [
      { id: 1, text: "x = 3" },
      { id: 2, text: "x = 5" },
      { id: 3, text: "x = 6" },
      { id: 4, text: "x = 9" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the coefficient of x² in the expression 3x² + 5x - 7?",
    options: [
      { id: 1, text: "3" },
      { id: 2, text: "5" },
      { id: 3, text: "-7" },
      { id: 4, text: "x²" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "Factorize: x² - 16",
    options: [
      { id: 1, text: "(x - 4)(x - 4)" },
      { id: 2, text: "(x + 4)(x + 4)" },
      { id: 3, text: "(x - 4)(x + 4)" },
      { id: 4, text: "(x - 8)(x + 2)" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "If a = 3 and b = 4, what is the value of 2a + 3b?",
    options: [
      { id: 1, text: "14" },
      { id: 2, text: "18" },
      { id: 3, text: "20" },
      { id: 4, text: "24" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "Solve the system: x + y = 10, x - y = 4",
    options: [
      { id: 1, text: "x = 6, y = 4" },
      { id: 2, text: "x = 7, y = 3" },
      { id: 3, text: "x = 8, y = 2" },
      { id: 4, text: "x = 9, y = 1" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the value of x² + 2xy + y² when x = 3 and y = 2?",
    options: [
      { id: 1, text: "25" },
      { id: 2, text: "36" },
      { id: 3, text: "49" },
      { id: 4, text: "64" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "If 4x = 28, what is x?",
    options: [
      { id: 1, text: "6" },
      { id: 2, text: "7" },
      { id: 3, text: "8" },
      { id: 4, text: "11" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "Simplify: (x² - 4)/(x - 2)",
    options: [
      { id: 1, text: "x - 2" },
      { id: 2, text: "x + 2" },
      { id: 3, text: "x² + 2" },
      { id: 4, text: "Cannot simplify" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the solution to 2x + 5 = 17?",
    options: [
      { id: 1, text: "x = 5" },
      { id: 2, text: "x = 6" },
      { id: 3, text: "x = 7" },
      { id: 4, text: "x = 11" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "Expand: (2x - 1)²",
    options: [
      { id: 1, text: "4x² - 4x + 1" },
      { id: 2, text: "4x² - 2x + 1" },
      { id: 3, text: "2x² - 4x + 1" },
      { id: 4, text: "4x² + 4x + 1" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "If 3x + 2y = 18 and x = 4, what is y?",
    options: [
      { id: 1, text: "2" },
      { id: 2, text: "3" },
      { id: 3, text: "4" },
      { id: 4, text: "5" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the degree of the polynomial 3x³ + 2x² - 5x + 1?",
    options: [
      { id: 1, text: "1" },
      { id: 2, text: "2" },
      { id: 3, text: "3" },
      { id: 4, text: "4" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "Solve for x: x/3 = 9",
    options: [
      { id: 1, text: "x = 3" },
      { id: 2, text: "x = 6" },
      { id: 3, text: "x = 12" },
      { id: 4, text: "x = 27" }
    ],
    correctOptionId: 4,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What are the roots of x² - 5x + 6 = 0?",
    options: [
      { id: 1, text: "x = 2, x = 3" },
      { id: 2, text: "x = 1, x = 6" },
      { id: 3, text: "x = -2, x = -3" },
      { id: 4, text: "x = 5, x = 6" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "If 2a - b = 10 and a = 6, what is b?",
    options: [
      { id: 1, text: "2" },
      { id: 2, text: "4" },
      { id: 3, text: "6" },
      { id: 4, text: "8" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "Simplify: 5(x + 3) - 2(x - 1)",
    options: [
      { id: 1, text: "3x + 13" },
      { id: 2, text: "3x + 17" },
      { id: 3, text: "7x + 13" },
      { id: 4, text: "7x + 17" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the value of (x + y)² - (x - y)²?",
    options: [
      { id: 1, text: "2xy" },
      { id: 2, text: "4xy" },
      { id: 3, text: "x² + y²" },
      { id: 4, text: "2x² + 2y²" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "If x/2 = y/3 and x + y = 15, what is x?",
    options: [
      { id: 1, text: "5" },
      { id: 2, text: "6" },
      { id: 3, text: "9" },
      { id: 4, text: "10" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "Factorize: x² + 6x + 9",
    options: [
      { id: 1, text: "(x + 3)²" },
      { id: 2, text: "(x - 3)²" },
      { id: 3, text: "(x + 3)(x - 3)" },
      { id: 4, text: "(x + 9)(x + 1)" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "Solve: 3(x - 4) = 2x + 5",
    options: [
      { id: 1, text: "x = 7" },
      { id: 2, text: "x = 17" },
      { id: 3, text: "x = 19" },
      { id: 4, text: "x = 23" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the sum of roots of x² - 8x + 15 = 0?",
    options: [
      { id: 1, text: "-8" },
      { id: 2, text: "8" },
      { id: 3, text: "15" },
      { id: 4, text: "-15" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "If x = 5 and y = -2, what is 3x - 4y?",
    options: [
      { id: 1, text: "7" },
      { id: 2, text: "13" },
      { id: 3, text: "17" },
      { id: 4, text: "23" }
    ],
    correctOptionId: 4,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the discriminant of x² - 4x + 4 = 0?",
    options: [
      { id: 1, text: "0" },
      { id: 2, text: "4" },
      { id: 3, text: "8" },
      { id: 4, text: "16" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "Simplify: (a²b³)/(ab²)",
    options: [
      { id: 1, text: "ab" },
      { id: 2, text: "a²b" },
      { id: 3, text: "ab²" },
      { id: 4, text: "a³b" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "If 2x + 3y = 16 and 3x + 2y = 19, what is x + y?",
    options: [
      { id: 1, text: "5" },
      { id: 2, text: "6" },
      { id: 3, text: "7" },
      { id: 4, text: "8" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.HARD
  }
];

// Arithmetic Questions
const arithmeticQuestions: QuestionData[] = [
  {
    questionText: "What is 25% of 80?",
    options: [
      { id: 1, text: "15" },
      { id: 2, text: "20" },
      { id: 3, text: "25" },
      { id: 4, text: "30" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "A shopkeeper marks an item 40% above cost price and gives 20% discount. What is his profit percentage?",
    options: [
      { id: 1, text: "12%" },
      { id: 2, text: "15%" },
      { id: 3, text: "18%" },
      { id: 4, text: "20%" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the average of 15, 20, 25, and 30?",
    options: [
      { id: 1, text: "20" },
      { id: 2, text: "22.5" },
      { id: 3, text: "25" },
      { id: 4, text: "27.5" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "If a number is increased by 20% and then decreased by 20%, what is the net change?",
    options: [
      { id: 1, text: "No change" },
      { id: 2, text: "4% increase" },
      { id: 3, text: "4% decrease" },
      { id: 4, text: "10% decrease" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the ratio of 24 to 36 in simplest form?",
    options: [
      { id: 1, text: "2:3" },
      { id: 2, text: "3:4" },
      { id: 3, text: "4:6" },
      { id: 4, text: "1:2" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "A train travels 360 km in 6 hours. What is its speed in km/h?",
    options: [
      { id: 1, text: "50 km/h" },
      { id: 2, text: "60 km/h" },
      { id: 3, text: "70 km/h" },
      { id: 4, text: "80 km/h" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the compound interest on Rs. 1000 at 10% per annum for 2 years?",
    options: [
      { id: 1, text: "Rs. 200" },
      { id: 2, text: "Rs. 210" },
      { id: 3, text: "Rs. 220" },
      { id: 4, text: "Rs. 250" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "If 5 men can do a work in 12 days, how many men are needed to do the same work in 10 days?",
    options: [
      { id: 1, text: "4 men" },
      { id: 2, text: "5 men" },
      { id: 3, text: "6 men" },
      { id: 4, text: "8 men" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is 3/4 expressed as a percentage?",
    options: [
      { id: 1, text: "60%" },
      { id: 2, text: "70%" },
      { id: 3, text: "75%" },
      { id: 4, text: "80%" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "A number when divided by 5 gives remainder 3. What is the remainder when twice the number is divided by 5?",
    options: [
      { id: 1, text: "1" },
      { id: 2, text: "2" },
      { id: 3, text: "3" },
      { id: 4, text: "6" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the HCF of 36 and 48?",
    options: [
      { id: 1, text: "6" },
      { id: 2, text: "12" },
      { id: 3, text: "18" },
      { id: 4, text: "24" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the LCM of 8 and 12?",
    options: [
      { id: 1, text: "16" },
      { id: 2, text: "20" },
      { id: 3, text: "24" },
      { id: 4, text: "32" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "A discount of 15% is given on an item. If the discounted price is Rs. 425, what was the original price?",
    options: [
      { id: 1, text: "Rs. 450" },
      { id: 2, text: "Rs. 500" },
      { id: 3, text: "Rs. 550" },
      { id: 4, text: "Rs. 600" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the simple interest on Rs. 2000 at 8% per annum for 3 years?",
    options: [
      { id: 1, text: "Rs. 400" },
      { id: 2, text: "Rs. 480" },
      { id: 3, text: "Rs. 520" },
      { id: 4, text: "Rs. 560" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is 0.125 expressed as a fraction?",
    options: [
      { id: 1, text: "1/4" },
      { id: 2, text: "1/6" },
      { id: 3, text: "1/8" },
      { id: 4, text: "1/10" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "If the selling price is Rs. 720 and profit is 20%, what is the cost price?",
    options: [
      { id: 1, text: "Rs. 600" },
      { id: 2, text: "Rs. 650" },
      { id: 3, text: "Rs. 700" },
      { id: 4, text: "Rs. 750" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the next number in the sequence: 2, 6, 12, 20, 30, ?",
    options: [
      { id: 1, text: "40" },
      { id: 2, text: "42" },
      { id: 3, text: "44" },
      { id: 4, text: "46" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "A mixture contains milk and water in the ratio 4:1. If 5 liters of water is added, the ratio becomes 4:3. How much milk was in the mixture?",
    options: [
      { id: 1, text: "10 liters" },
      { id: 2, text: "15 liters" },
      { id: 3, text: "20 liters" },
      { id: 4, text: "25 liters" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "What is the sum of first 10 natural numbers?",
    options: [
      { id: 1, text: "45" },
      { id: 2, text: "50" },
      { id: 3, text: "55" },
      { id: 4, text: "60" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "If the price of a commodity increases by 25%, by what percentage should consumption be reduced to keep the expenditure same?",
    options: [
      { id: 1, text: "20%" },
      { id: 2, text: "25%" },
      { id: 3, text: "30%" },
      { id: 4, text: "40%" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "What is 1/2 + 1/3?",
    options: [
      { id: 1, text: "2/5" },
      { id: 2, text: "3/5" },
      { id: 3, text: "5/6" },
      { id: 4, text: "6/5" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the square of 15?",
    options: [
      { id: 1, text: "200" },
      { id: 2, text: "225" },
      { id: 3, text: "250" },
      { id: 4, text: "275" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "If 30% of a number is 45, what is the number?",
    options: [
      { id: 1, text: "120" },
      { id: 2, text: "135" },
      { id: 3, text: "150" },
      { id: 4, text: "165" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "A person bought an article for Rs. 800 and sold it for Rs. 1000. What is his profit percentage?",
    options: [
      { id: 1, text: "20%" },
      { id: 2, text: "25%" },
      { id: 3, text: "30%" },
      { id: 4, text: "35%" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the value of (12² - 8²)?",
    options: [
      { id: 1, text: "60" },
      { id: 2, text: "80" },
      { id: 3, text: "100" },
      { id: 4, text: "120" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is 5/8 expressed as a decimal?",
    options: [
      { id: 1, text: "0.5" },
      { id: 2, text: "0.625" },
      { id: 3, text: "0.75" },
      { id: 4, text: "0.875" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "If the ratio of boys to girls in a class is 3:2 and there are 30 students, how many girls are there?",
    options: [
      { id: 1, text: "10" },
      { id: 2, text: "12" },
      { id: 3, text: "15" },
      { id: 4, text: "18" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the remainder when 47 is divided by 6?",
    options: [
      { id: 1, text: "3" },
      { id: 2, text: "4" },
      { id: 3, text: "5" },
      { id: 4, text: "6" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "A train covers 120 km in 2 hours. What is its speed in m/s?",
    options: [
      { id: 1, text: "15 m/s" },
      { id: 2, text: "16.67 m/s" },
      { id: 3, text: "20 m/s" },
      { id: 4, text: "25 m/s" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the value of 2³ × 3²?",
    options: [
      { id: 1, text: "48" },
      { id: 2, text: "54" },
      { id: 3, text: "64" },
      { id: 4, text: "72" }
    ],
    correctOptionId: 4,
    marks: 1,
    difficulty: Difficulty.EASY
  }
];

// Geometry & Mensuration Questions
const geometryQuestions: QuestionData[] = [
  {
    questionText: "What is the area of a rectangle with length 8 cm and breadth 5 cm?",
    options: [
      { id: 1, text: "13 cm²" },
      { id: 2, text: "26 cm²" },
      { id: 3, text: "40 cm²" },
      { id: 4, text: "80 cm²" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the perimeter of a square with side 6 cm?",
    options: [
      { id: 1, text: "12 cm" },
      { id: 2, text: "18 cm" },
      { id: 3, text: "24 cm" },
      { id: 4, text: "36 cm" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the area of a circle with radius 7 cm? (Take π = 22/7)",
    options: [
      { id: 1, text: "44 cm²" },
      { id: 2, text: "88 cm²" },
      { id: 3, text: "154 cm²" },
      { id: 4, text: "308 cm²" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the volume of a cube with edge 4 cm?",
    options: [
      { id: 1, text: "16 cm³" },
      { id: 2, text: "32 cm³" },
      { id: 3, text: "48 cm³" },
      { id: 4, text: "64 cm³" }
    ],
    correctOptionId: 4,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the area of a triangle with base 10 cm and height 6 cm?",
    options: [
      { id: 1, text: "30 cm²" },
      { id: 2, text: "40 cm²" },
      { id: 3, text: "50 cm²" },
      { id: 4, text: "60 cm²" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the circumference of a circle with diameter 14 cm? (Take π = 22/7)",
    options: [
      { id: 1, text: "22 cm" },
      { id: 2, text: "44 cm" },
      { id: 3, text: "66 cm" },
      { id: 4, text: "88 cm" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the volume of a cylinder with radius 5 cm and height 10 cm? (Take π = 22/7)",
    options: [
      { id: 1, text: "550 cm³" },
      { id: 2, text: "650 cm³" },
      { id: 3, text: "750 cm³" },
      { id: 4, text: "850 cm³" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the area of a trapezium with parallel sides 8 cm and 12 cm, and height 5 cm?",
    options: [
      { id: 1, text: "40 cm²" },
      { id: 2, text: "50 cm²" },
      { id: 3, text: "60 cm²" },
      { id: 4, text: "80 cm²" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the surface area of a cube with edge 6 cm?",
    options: [
      { id: 1, text: "144 cm²" },
      { id: 2, text: "180 cm²" },
      { id: 3, text: "216 cm²" },
      { id: 4, text: "252 cm²" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the area of a rhombus with diagonals 10 cm and 12 cm?",
    options: [
      { id: 1, text: "50 cm²" },
      { id: 2, text: "60 cm²" },
      { id: 3, text: "70 cm²" },
      { id: 4, text: "120 cm²" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the volume of a sphere with radius 3 cm? (Take π = 22/7)",
    options: [
      { id: 1, text: "88 cm³" },
      { id: 2, text: "113.14 cm³" },
      { id: 3, text: "132 cm³" },
      { id: 4, text: "154 cm³" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the area of a parallelogram with base 9 cm and height 7 cm?",
    options: [
      { id: 1, text: "56 cm²" },
      { id: 2, text: "63 cm²" },
      { id: 3, text: "70 cm²" },
      { id: 4, text: "81 cm²" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the diagonal of a square with side 8 cm?",
    options: [
      { id: 1, text: "8√2 cm" },
      { id: 2, text: "10 cm" },
      { id: 3, text: "12 cm" },
      { id: 4, text: "16 cm" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the area of an equilateral triangle with side 6 cm?",
    options: [
      { id: 1, text: "9√3 cm²" },
      { id: 2, text: "12√3 cm²" },
      { id: 3, text: "15√3 cm²" },
      { id: 4, text: "18√3 cm²" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the curved surface area of a cylinder with radius 7 cm and height 10 cm? (Take π = 22/7)",
    options: [
      { id: 1, text: "220 cm²" },
      { id: 2, text: "330 cm²" },
      { id: 3, text: "440 cm²" },
      { id: 4, text: "550 cm²" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the volume of a cuboid with length 10 cm, breadth 6 cm, and height 4 cm?",
    options: [
      { id: 1, text: "200 cm³" },
      { id: 2, text: "220 cm³" },
      { id: 3, text: "240 cm³" },
      { id: 4, text: "260 cm³" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the area of a sector of a circle with radius 14 cm and central angle 60°? (Take π = 22/7)",
    options: [
      { id: 1, text: "102.67 cm²" },
      { id: 2, text: "105.33 cm²" },
      { id: 3, text: "110.67 cm²" },
      { id: 4, text: "115.33 cm²" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "What is the total surface area of a cylinder with radius 5 cm and height 12 cm? (Take π = 22/7)",
    options: [
      { id: 1, text: "440 cm²" },
      { id: 2, text: "510 cm²" },
      { id: 3, text: "534 cm²" },
      { id: 4, text: "580 cm²" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the area of a circle inscribed in a square of side 10 cm? (Take π = 22/7)",
    options: [
      { id: 1, text: "55 cm²" },
      { id: 2, text: "70 cm²" },
      { id: 3, text: "78.5 cm²" },
      { id: 4, text: "100 cm²" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the volume of a cone with radius 6 cm and height 8 cm? (Take π = 22/7)",
    options: [
      { id: 1, text: "264 cm³" },
      { id: 2, text: "288 cm³" },
      { id: 3, text: "301.71 cm³" },
      { id: 4, text: "316 cm³" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the area of a right-angled triangle with legs 5 cm and 12 cm?",
    options: [
      { id: 1, text: "30 cm²" },
      { id: 2, text: "35 cm²" },
      { id: 3, text: "40 cm²" },
      { id: 4, text: "45 cm²" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the perimeter of a rectangle with length 15 cm and breadth 8 cm?",
    options: [
      { id: 1, text: "38 cm" },
      { id: 2, text: "46 cm" },
      { id: 3, text: "50 cm" },
      { id: 4, text: "56 cm" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "What is the area of a regular hexagon with side 6 cm?",
    options: [
      { id: 1, text: "54√3 cm²" },
      { id: 2, text: "72√3 cm²" },
      { id: 3, text: "90√3 cm²" },
      { id: 4, text: "108√3 cm²" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "What is the volume of a hemisphere with radius 7 cm? (Take π = 22/7)",
    options: [
      { id: 1, text: "359.33 cm³" },
      { id: 2, text: "718.67 cm³" },
      { id: 3, text: "1078 cm³" },
      { id: 4, text: "1437.33 cm³" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "What is the area of a square whose diagonal is 10 cm?",
    options: [
      { id: 1, text: "40 cm²" },
      { id: 2, text: "50 cm²" },
      { id: 3, text: "60 cm²" },
      { id: 4, text: "100 cm²" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the curved surface area of a cone with radius 5 cm and slant height 13 cm? (Take π = 22/7)",
    options: [
      { id: 1, text: "180 cm²" },
      { id: 2, text: "204.29 cm²" },
      { id: 3, text: "220 cm²" },
      { id: 4, text: "260 cm²" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the area of an isosceles triangle with equal sides 5 cm and base 6 cm?",
    options: [
      { id: 1, text: "10 cm²" },
      { id: 2, text: "12 cm²" },
      { id: 3, text: "14 cm²" },
      { id: 4, text: "16 cm²" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the volume of a pyramid with base area 36 cm² and height 9 cm?",
    options: [
      { id: 1, text: "108 cm³" },
      { id: 2, text: "120 cm³" },
      { id: 3, text: "132 cm³" },
      { id: 4, text: "144 cm³" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the area of a circle with circumference 44 cm? (Take π = 22/7)",
    options: [
      { id: 1, text: "154 cm²" },
      { id: 2, text: "168 cm²" },
      { id: 3, text: "176 cm²" },
      { id: 4, text: "196 cm²" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the diagonal of a cuboid with length 12 cm, breadth 5 cm, and height 4 cm?",
    options: [
      { id: 1, text: "13 cm" },
      { id: 2, text: "14 cm" },
      { id: 3, text: "15 cm" },
      { id: 4, text: "16 cm" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the area of a triangle with sides 5 cm, 6 cm, and 7 cm?",
    options: [
      { id: 1, text: "6√6 cm²" },
      { id: 2, text: "8√6 cm²" },
      { id: 3, text: "10√6 cm²" },
      { id: 4, text: "12√6 cm²" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.HARD
  }
];

// Data Interpretation Questions
const dataInterpretationQuestions: QuestionData[] = [
  {
    questionText: "In a survey of 200 students, 120 like Math, 80 like Science, and 60 like both. How many students like neither?",
    options: [
      { id: 1, text: "40" },
      { id: 2, text: "60" },
      { id: 3, text: "80" },
      { id: 4, text: "100" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "A company's sales were Rs. 50000 in January, Rs. 60000 in February, and Rs. 55000 in March. What is the average monthly sales?",
    options: [
      { id: 1, text: "Rs. 50000" },
      { id: 2, text: "Rs. 52500" },
      { id: 3, text: "Rs. 55000" },
      { id: 4, text: "Rs. 60000" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "If a pie chart shows 30% for category A, 40% for category B, and 30% for category C, and total is 2000, what is the value of category B?",
    options: [
      { id: 1, text: "600" },
      { id: 2, text: "700" },
      { id: 3, text: "800" },
      { id: 4, text: "900" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "In a bar graph, if the height represents value and one bar is twice as tall as another, what is the ratio of their values?",
    options: [
      { id: 1, text: "1:2" },
      { id: 2, text: "2:1" },
      { id: 3, text: "1:4" },
      { id: 4, text: "4:1" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "A line graph shows profit of Rs. 5000 in 2020 and Rs. 7500 in 2021. What is the percentage increase?",
    options: [
      { id: 1, text: "40%" },
      { id: 2, text: "50%" },
      { id: 3, text: "60%" },
      { id: 4, text: "70%" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "A table shows: Product A - 25 units, Product B - 30 units, Product C - 45 units. What percentage does Product C represent?",
    options: [
      { id: 1, text: "30%" },
      { id: 2, text: "35%" },
      { id: 3, text: "40%" },
      { id: 4, text: "45%" }
    ],
    correctOptionId: 4,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "In a frequency distribution, if 10 students scored between 50-60, 15 between 60-70, and 5 above 70, what is the total number of students?",
    options: [
      { id: 1, text: "25" },
      { id: 2, text: "30" },
      { id: 3, text: "35" },
      { id: 4, text: "40" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "If a histogram shows class intervals 0-10, 10-20, 20-30 with frequencies 5, 8, 7 respectively, what is the mean of the data?",
    options: [
      { id: 1, text: "15" },
      { id: 2, text: "16" },
      { id: 3, text: "17" },
      { id: 4, text: "18" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "A scatter plot shows positive correlation. What does this mean?",
    options: [
      { id: 1, text: "As x increases, y decreases" },
      { id: 2, text: "As x increases, y increases" },
      { id: 3, text: "No relationship between x and y" },
      { id: 4, text: "Cannot determine" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "In a data set, if mode is 15 and median is 18, what can be said about the distribution?",
    options: [
      { id: 1, text: "Normal distribution" },
      { id: 2, text: "Right skewed" },
      { id: 3, text: "Left skewed" },
      { id: 4, text: "Cannot determine" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "If the range of data is 50 and minimum value is 20, what is the maximum value?",
    options: [
      { id: 1, text: "60" },
      { id: 2, text: "70" },
      { id: 3, text: "80" },
      { id: 4, text: "90" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "A cumulative frequency graph shows 50% mark at 60. What is the median?",
    options: [
      { id: 1, text: "50" },
      { id: 2, text: "55" },
      { id: 3, text: "60" },
      { id: 4, text: "65" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "If mean of 5 numbers is 20, what is their sum?",
    options: [
      { id: 1, text: "80" },
      { id: 2, text: "100" },
      { id: 3, text: "120" },
      { id: 4, text: "140" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "In a pie chart, if one sector represents 90 degrees, what percentage does it represent?",
    options: [
      { id: 1, text: "20%" },
      { id: 2, text: "25%" },
      { id: 3, text: "30%" },
      { id: 4, text: "35%" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "A box plot shows Q1 = 25, Q2 = 40, Q3 = 55. What is the interquartile range?",
    options: [
      { id: 1, text: "15" },
      { id: 2, text: "30" },
      { id: 3, text: "40" },
      { id: 4, text: "55" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "If standard deviation is 0, what does it mean?",
    options: [
      { id: 1, text: "All values are different" },
      { id: 2, text: "All values are same" },
      { id: 3, text: "High variability" },
      { id: 4, text: "Cannot determine" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "A line graph shows temperature from 10°C to 30°C over 4 hours. What is the average rate of increase per hour?",
    options: [
      { id: 1, text: "4°C/hour" },
      { id: 2, text: "5°C/hour" },
      { id: 3, text: "6°C/hour" },
      { id: 4, text: "8°C/hour" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "In a bar chart, if values are 20, 40, 60, 80, what is the ratio of smallest to largest?",
    options: [
      { id: 1, text: "1:2" },
      { id: 2, text: "1:3" },
      { id: 3, text: "1:4" },
      { id: 4, text: "2:3" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "If the mean of a data set is 50 and one value 60 is changed to 70, how does the mean change?",
    options: [
      { id: 1, text: "Increases" },
      { id: 2, text: "Decreases" },
      { id: 3, text: "Remains same" },
      { id: 4, text: "Cannot determine" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "A frequency polygon connects midpoints of class intervals. If intervals are 10-20, 20-30, 30-40, what are the midpoints?",
    options: [
      { id: 1, text: "10, 20, 30" },
      { id: 2, text: "15, 25, 35" },
      { id: 3, text: "20, 30, 40" },
      { id: 4, text: "25, 35, 45" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "In a stem-and-leaf plot, if stem is 5 and leaves are 2, 4, 7, what values do they represent?",
    options: [
      { id: 1, text: "52, 54, 57" },
      { id: 2, text: "25, 45, 75" },
      { id: 3, text: "5.2, 5.4, 5.7" },
      { id: 4, text: "2.5, 4.5, 7.5" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "A ogive (cumulative frequency curve) is used to find:",
    options: [
      { id: 1, text: "Mean" },
      { id: 2, text: "Median and quartiles" },
      { id: 3, text: "Mode" },
      { id: 4, text: "Range" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "If a histogram has unequal class widths, the height should represent:",
    options: [
      { id: 1, text: "Frequency" },
      { id: 2, text: "Frequency density" },
      { id: 3, text: "Cumulative frequency" },
      { id: 4, text: "Relative frequency" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.HARD
  },
  {
    questionText: "In a time series graph showing sales over months, what does a downward trend indicate?",
    options: [
      { id: 1, text: "Increasing sales" },
      { id: 2, text: "Decreasing sales" },
      { id: 3, text: "Constant sales" },
      { id: 4, text: "Cannot determine" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "If mode = 15, median = 20, mean = 22, the distribution is:",
    options: [
      { id: 1, text: "Normal" },
      { id: 2, text: "Right skewed" },
      { id: 3, text: "Left skewed" },
      { id: 4, text: "Symmetric" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "A compound bar chart shows two categories. If one bar segment is 40% of total bar, what percentage is the other?",
    options: [
      { id: 1, text: "40%" },
      { id: 2, text: "50%" },
      { id: 3, text: "60%" },
      { id: 4, text: "Cannot determine" }
    ],
    correctOptionId: 3,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "In a grouped frequency table, if classes are 0-10, 10-20, 20-30, which class does 10 belong to?",
    options: [
      { id: 1, text: "First class" },
      { id: 2, text: "Second class" },
      { id: 3, text: "Both classes" },
      { id: 4, text: "Cannot determine" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "What is the formula for variance?",
    options: [
      { id: 1, text: "Σ(x - mean)² / n" },
      { id: 2, text: "Σ(x - mean) / n" },
      { id: 3, text: "Σx² / n" },
      { id: 4, text: "Σx / n" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  },
  {
    questionText: "A scatter diagram with points forming a line from bottom-left to top-right shows:",
    options: [
      { id: 1, text: "Positive correlation" },
      { id: 2, text: "Negative correlation" },
      { id: 3, text: "No correlation" },
      { id: 4, text: "Perfect negative correlation" }
    ],
    correctOptionId: 1,
    marks: 1,
    difficulty: Difficulty.EASY
  },
  {
    questionText: "If the first quartile is 30 and third quartile is 60, what is the quartile deviation?",
    options: [
      { id: 1, text: "10" },
      { id: 2, text: "15" },
      { id: 3, text: "20" },
      { id: 4, text: "30" }
    ],
    correctOptionId: 2,
    marks: 1,
    difficulty: Difficulty.MEDIUM
  }
];

async function addAlgebraQuestions() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));
  const sectionModel = app.get<Model<SectionDocument>>(getModelToken(Section.name));

  try {
    // Check if quiz ID is provided as argument
    const quizIdArg = process.argv[2];
    
    let algebraQuiz;
    
    if (quizIdArg) {
      // Use provided quiz ID
      if (!Types.ObjectId.isValid(quizIdArg)) {
        console.log('❌ Invalid quiz ID format. Please provide a valid MongoDB ObjectId.');
        await app.close();
        return;
      }
      algebraQuiz = await quizModel.findById(quizIdArg);
      if (!algebraQuiz) {
        console.log(`❌ Quiz with ID ${quizIdArg} not found.`);
        await app.close();
        return;
      }
    } else {
      // Try to find Algebra quiz - try multiple variations
      algebraQuiz = await quizModel.findOne({ title: /^Algebra$/i, isActive: true });
      
      if (!algebraQuiz) {
        algebraQuiz = await quizModel.findOne({ title: /Algebra/i, isActive: true });
      }
      
      if (!algebraQuiz) {
        // List all available quizzes
        const allQuizzes = await quizModel.find({ isActive: true }).select('title _id').lean();
        console.log('❌ Algebra quiz not found. Available quizzes:');
        allQuizzes.forEach((q, index) => console.log(`   ${index + 1}. ${q.title} (ID: ${q._id})`));
        console.log('\n💡 Usage options:');
        console.log('   1. Create an "Algebra" quiz first');
        console.log('   2. Run: npm run add:algebra-questions <quizId>');
        console.log('   3. Example: npm run add:algebra-questions 692a7182af22046577d034ab');
        await app.close();
        return;
      }
    }

    console.log(`✅ Found quiz: ${algebraQuiz.title} (${algebraQuiz._id})`);

    // Find sections
    const sections = [
      { name: /algebra/i, questions: algebraQuestions, displayName: "Algebra" },
      { name: /arithmetic/i, questions: arithmeticQuestions, displayName: "Arithmetic" },
      { name: /geometry.*mensuration|mensuration.*geometry/i, questions: geometryQuestions, displayName: "Geometry & Mensuration" },
      { name: /data.*interpretation|di/i, questions: dataInterpretationQuestions, displayName: "Data Interpretation (DI)" }
    ];

    let totalAdded = 0;
    const sectionResults = [];

    for (const sectionData of sections) {
      const section = await sectionModel.findOne({
        quizId: algebraQuiz._id,
        name: sectionData.name,
        isActive: true
      });

      if (!section) {
        console.log(`⚠️  ${sectionData.displayName} section not found. Skipping...`);
        continue;
      }

      console.log(`\n✅ Found section: ${section.description || section.name} (${section.name})`);
      console.log(`📝 Adding ${sectionData.questions.length} ${sectionData.displayName} questions...`);

      let sectionCount = 0;
      for (const q of sectionData.questions) {
        const question = new questionModel({
          quizId: algebraQuiz._id,
          sectionId: section.name.toLowerCase(),
          questionText: q.questionText,
          options: q.options,
          correctOptionId: q.correctOptionId,
          marks: q.marks || 1,
          negativeMarks: q.negativeMarks || 0,
          difficulty: q.difficulty || Difficulty.MEDIUM,
          type: 'mcq',
          isActive: true
        });
        await question.save();
        sectionCount++;
        totalAdded++;
        if (sectionCount <= 5 || sectionCount === sectionData.questions.length) {
          console.log(`   ✓ ${sectionCount}. ${q.questionText.substring(0, 60)}...`);
        }
      }

      sectionResults.push({
        name: sectionData.displayName,
        count: sectionCount
      });

      console.log(`   ✅ Added ${sectionCount} questions for ${sectionData.displayName}`);
    }

    console.log(`\n✅ Successfully added ${totalAdded} questions total!`);
    sectionResults.forEach(result => {
      console.log(`   - ${result.count} ${result.name} questions`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stack) {
      console.error(error.stack);
    }
  } finally {
    await app.close();
    console.log('\n✅ Database connection closed');
  }
}

addAlgebraQuestions();

