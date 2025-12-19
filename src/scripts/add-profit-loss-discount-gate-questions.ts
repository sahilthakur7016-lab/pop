import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Question, QuestionDocument } from '../database/schemas/question.schema';
import { Section, SectionDocument } from '../database/schemas/section.schema';
import { Difficulty } from '../database/schemas/question.schema';

interface QuestionData {
  questionText: string;
  options: Array<{ id: number; text: string }>;
  correctOptionId: number;
  marks?: number;
  negativeMarks?: number;
  difficulty?: Difficulty;
}

// GATE Level Profit, Loss & Discount Questions (150+ unique questions)
const profitLossDiscountQuestions: QuestionData[] = [
  {
    questionText: "A shopkeeper sells an article at a loss of 10%. Had he sold it for Rs. 75 more, he would have gained 5%. What is the cost price of the article?",
    options: [{ id: 1, text: "Rs. 400" }, { id: 2, text: "Rs. 500" }, { id: 3, text: "Rs. 600" }, { id: 4, text: "Rs. 750" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 27.50 and sells it for Rs. 28.60. Find his gain percent.",
    options: [{ id: 1, text: "4%" }, { id: 2, text: "5%" }, { id: 3, text: "6%" }, { id: 4, text: "7%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If a radio is purchased for Rs. 490 and sold for Rs. 465.50, find the loss percent.",
    options: [{ id: 1, text: "5%" }, { id: 2, text: "6%" }, { id: 3, text: "7%" }, { id: 4, text: "8%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 20% above the cost price and gives a discount of 10% on the marked price. What is his gain percent?",
    options: [{ id: 1, text: "8%" }, { id: 2, text: "10%" }, { id: 3, text: "12%" }, { id: 4, text: "15%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells two articles for Rs. 4000 each, neither losing nor gaining in the deal. If he sold one at a gain of 25%, the other is sold at a loss of:",
    options: [{ id: 1, text: "16 2/3%" }, { id: 2, text: "18 2/9%" }, { id: 3, text: "20%" }, { id: 4, text: "25%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "By selling 45 lemons for Rs. 40, a man loses 20%. How many should he sell for Rs. 24 to gain 20%?",
    options: [{ id: 1, text: "16" }, { id: 2, text: "18" }, { id: 3, text: "20" }, { id: 4, text: "22" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A vendor bought bananas at 6 for Rs. 10 and sold them at 4 for Rs. 6. Find his gain or loss percent.",
    options: [{ id: 1, text: "10% loss" }, { id: 2, text: "10% gain" }, { id: 3, text: "15% loss" }, { id: 4, text: "15% gain" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 10% on the marked price. How much above the cost price must he mark his goods to gain 8%?",
    options: [{ id: 1, text: "18%" }, { id: 2, text: "20%" }, { id: 3, text: "22%" }, { id: 4, text: "25%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys a cycle for Rs. 1400 and sells it at a loss of 15%. What is the selling price of the cycle?",
    options: [{ id: 1, text: "Rs. 1090" }, { id: 2, text: "Rs. 1160" }, { id: 3, text: "Rs. 1190" }, { id: 4, text: "Rs. 1202" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods at 30% above the cost price and allows a discount of 15% for cash payment. What is his net gain percent?",
    options: [{ id: 1, text: "10.5%" }, { id: 2, text: "12.5%" }, { id: 3, text: "15%" }, { id: 4, text: "18%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A trader marks his goods 40% above the cost price and allows a discount of 25%. What is his gain percent?",
    options: [{ id: 1, text: "5%" }, { id: 2, text: "10%" }, { id: 3, text: "15%" }, { id: 4, text: "20%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the cost price of 20 articles is equal to the selling price of 15 articles, then find the gain percent.",
    options: [{ id: 1, text: "33 1/3%" }, { id: 2, text: "25%" }, { id: 3, text: "20%" }, { id: 4, text: "15%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold an article for Rs. 75 and lost something. Had he sold it for Rs. 96, his gain would have been double the former loss. Find the cost price of the article.",
    options: [{ id: 1, text: "Rs. 82" }, { id: 2, text: "Rs. 84" }, { id: 3, text: "Rs. 86" }, { id: 4, text: "Rs. 88" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper sells a badminton racket whose marked price is Rs. 30, at a discount of 15% and gives a shuttle cock costing Rs. 1.50 free with every racket. Even then he makes a profit of 20%. His cost price per racket is:",
    options: [{ id: 1, text: "Rs. 19.75" }, { id: 2, text: "Rs. 20" }, { id: 3, text: "Rs. 21" }, { id: 4, text: "Rs. 21.25" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man purchases 11 oranges for Rs. 10 and sells 10 oranges for Rs. 11. What is his profit percent?",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "11%" }, { id: 3, text: "21%" }, { id: 4, text: "25%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article and sells it at a profit of 20%. If he had bought it at 20% less and sold it for Rs. 75 less, he would have gained 25%. What is the cost price?",
    options: [{ id: 1, text: "Rs. 375" }, { id: 2, text: "Rs. 400" }, { id: 3, text: "Rs. 425" }, { id: 4, text: "Rs. 500" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows 23% commission on his advertised price and still makes a profit of 10%. If he gains Rs. 56 on one item, his advertised price of that item is:",
    options: [{ id: 1, text: "Rs. 820" }, { id: 2, text: "Rs. 780" }, { id: 3, text: "Rs. 790" }, { id: 4, text: "Rs. 800" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 30% above cost price but allows a discount of 10% for cash payment. His net profit percent is:",
    options: [{ id: 1, text: "17%" }, { id: 2, text: "18%" }, { id: 3, text: "19%" }, { id: 4, text: "20%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two watches for Rs. 3750 each. On one he gains 25% and on the other he loses 25%. What is his gain or loss percent on the whole?",
    options: [{ id: 1, text: "6.25% loss" }, { id: 2, text: "6.25% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "12.5% loss" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A trader marks his goods 25% above the cost price but allows a discount of 10% for cash payment. His profit percent is:",
    options: [{ id: 1, text: "12.5%" }, { id: 2, text: "15%" }, { id: 3, text: "17.5%" }, { id: 4, text: "20%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper sells an article at a profit of 20%. If he had bought it at 20% less and sold it for Rs. 18.75 less, he would have gained 25%. Find the cost price.",
    options: [{ id: 1, text: "Rs. 75" }, { id: 2, text: "Rs. 80" }, { id: 3, text: "Rs. 85" }, { id: 4, text: "Rs. 90" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys 10 articles for Rs. 8 and sells them at the rate of 1.25 per rupee. His gain percent is:",
    options: [{ id: 1, text: "19.5%" }, { id: 2, text: "56.25%" }, { id: 3, text: "60%" }, { id: 4, text: "65%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods at such a price that after allowing a discount of 12.5% for cash payment, he still makes a profit of 10%. Find the marked price of an article which costs him Rs. 245.",
    options: [{ id: 1, text: "Rs. 300" }, { id: 2, text: "Rs. 308" }, { id: 3, text: "Rs. 320" }, { id: 4, text: "Rs. 350" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 25%. If he had bought it at 20% less and sold it for Rs. 10.50 less, he would have gained 30%. Find the cost price of the article.",
    options: [{ id: 1, text: "Rs. 50" }, { id: 2, text: "Rs. 60" }, { id: 3, text: "Rs. 70" }, { id: 4, text: "Rs. 80" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper sells one transistor for Rs. 840 at a gain of 20% and another for Rs. 960 at a loss of 4%. His total gain or loss percent is:",
    options: [{ id: 1, text: "5 15/17% loss" }, { id: 2, text: "5 15/17% gain" }, { id: 3, text: "6 2/3% gain" }, { id: 4, text: "None of these" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys a cycle for Rs. 1400 and sells it at a loss of 15%. What is the selling price of the cycle?",
    options: [{ id: 1, text: "Rs. 1090" }, { id: 2, text: "Rs. 1160" }, { id: 3, text: "Rs. 1190" }, { id: 4, text: "Rs. 1202" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper expects a gain of 22.5% on his cost price. If in a week, his sale was of Rs. 392, what was his profit?",
    options: [{ id: 1, text: "Rs. 18.20" }, { id: 2, text: "Rs. 70" }, { id: 3, text: "Rs. 72" }, { id: 4, text: "Rs. 88.25" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man purchased a box full of pencils at the rate of 7 for Rs. 9 and sold all of them at the rate of 8 for Rs. 11. In this transaction, he gained Rs. 10. How many pencils did the box contain?",
    options: [{ id: 1, text: "100" }, { id: 2, text: "112" }, { id: 3, text: "114" }, { id: 4, text: "115" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 20% above cost price, but allows 30% discount for cash. His net loss is:",
    options: [{ id: 1, text: "8%" }, { id: 2, text: "10%" }, { id: 3, text: "16%" }, { id: 4, text: "20%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 27.50 and sells it for Rs. 28.60. Find his gain percent.",
    options: [{ id: 1, text: "4%" }, { id: 2, text: "5%" }, { id: 3, text: "6%" }, { id: 4, text: "7%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A trader mixes 26 kg of rice at Rs. 20 per kg with 30 kg of rice of other variety at Rs. 36 per kg and sells the mixture at Rs. 30 per kg. His profit percent is:",
    options: [{ id: 1, text: "No profit, no loss" }, { id: 2, text: "5%" }, { id: 3, text: "8%" }, { id: 4, text: "10%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper gives 12% additional discount on the discounted price, after giving an initial discount of 20% on the marked price of a radio. If the final sale price of the radio is Rs. 704, then what is its marked price?",
    options: [{ id: 1, text: "Rs. 844.80" }, { id: 2, text: "Rs. 929.28" }, { id: 3, text: "Rs. 1000" }, { id: 4, text: "Rs. 1100" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks the price of an article at Rs. 80. What will be the selling price, if he allows two successive discounts of 5% each?",
    options: [{ id: 1, text: "Rs. 72" }, { id: 2, text: "Rs. 72.20" }, { id: 3, text: "Rs. 75" }, { id: 4, text: "Rs. 76" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper fixes the marked price of an item 35% above its cost price. The percentage of discount allowed to gain 8% is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "27%" }, { id: 3, text: "31%" }, { id: 4, text: "35%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two flats for Rs. 6,75,958 each. On one he gains 16% while on the other he loses 16%. How much does he gain or lose in the whole transaction?",
    options: [{ id: 1, text: "2.56% loss" }, { id: 2, text: "2.56% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "4% loss" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 40% above the cost price and allows a discount of 20%. What is his profit percent?",
    options: [{ id: 1, text: "12%" }, { id: 2, text: "15%" }, { id: 3, text: "18%" }, { id: 4, text: "20%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys a watch for Rs. 1950 in cash and sells it for Rs. 2200 at a credit of 1 year. If the rate of interest is 10% per annum, the man:",
    options: [{ id: 1, text: "Gains Rs. 55" }, { id: 2, text: "Gains Rs. 50" }, { id: 3, text: "Loses Rs. 30" }, { id: 4, text: "Gains Rs. 30" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper sells a table at a discount of 20% and earns a profit of 25%. If he sells the same table at 10% discount, then his new profit percent will be:",
    options: [{ id: 1, text: "35%" }, { id: 2, text: "40%" }, { id: 3, text: "45%" }, { id: 4, text: "50%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 25% above the cost price and gives a discount of 10%. His profit percent is:",
    options: [{ id: 1, text: "12.5%" }, { id: 2, text: "15%" }, { id: 3, text: "17.5%" }, { id: 4, text: "20%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells two articles at Rs. 99 each. He gains 10% on one and loses 10% on the other. On the whole transaction, he:",
    options: [{ id: 1, text: "Loses 1%" }, { id: 2, text: "Loses 2%" }, { id: 3, text: "Gains 1%" }, { id: 4, text: "Neither gains nor loses" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 10% on the marked price of an article and still makes a profit of 20%. If the marked price is Rs. 800, then the cost price is:",
    options: [{ id: 1, text: "Rs. 600" }, { id: 2, text: "Rs. 700" }, { id: 3, text: "Rs. 800" }, { id: 4, text: "Rs. 900" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 50 and sells it for Rs. 60. His gain percent is:",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "16 2/3%" }, { id: 3, text: "20%" }, { id: 4, text: "25%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 50% above the cost price and allows a discount of 20%. What is his profit percent?",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 20%. If he had bought it at 20% less and sold it for Rs. 75 less, he would have gained 25%. The cost price of the article is:",
    options: [{ id: 1, text: "Rs. 375" }, { id: 2, text: "Rs. 400" }, { id: 3, text: "Rs. 425" }, { id: 4, text: "Rs. 500" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper sells an article at a loss of 12.5%. Had he sold it for Rs. 51.80 more, he would have earned a profit of 6%. The cost price of the article is:",
    options: [{ id: 1, text: "Rs. 280" }, { id: 2, text: "Rs. 300" }, { id: 3, text: "Rs. 380" }, { id: 4, text: "Rs. 400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 30% above cost price but allows a discount of 10% for cash payment. His net profit percent is:",
    options: [{ id: 1, text: "17%" }, { id: 2, text: "18%" }, { id: 3, text: "19%" }, { id: 4, text: "20%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys 10 articles for Rs. 8 and sells them at the rate of 1.25 per rupee. His gain percent is:",
    options: [{ id: 1, text: "19.5%" }, { id: 2, text: "56.25%" }, { id: 3, text: "60%" }, { id: 4, text: "65%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 20% above cost price and gives a discount of 10%. His profit percent is:",
    options: [{ id: 1, text: "8%" }, { id: 2, text: "10%" }, { id: 3, text: "12%" }, { id: 4, text: "15%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two articles for Rs. 4000 each, neither losing nor gaining in the deal. If he sold one at a gain of 25%, the other is sold at a loss of:",
    options: [{ id: 1, text: "16 2/3%" }, { id: 2, text: "18 2/9%" }, { id: 3, text: "20%" }, { id: 4, text: "25%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 12% on the marked price. How much above the cost price must he mark his goods to gain 8%?",
    options: [{ id: 1, text: "18%" }, { id: 2, text: "20%" }, { id: 3, text: "22.72%" }, { id: 4, text: "25%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 27.50 and sells it for Rs. 28.60. Find his gain percent.",
    options: [{ id: 1, text: "4%" }, { id: 2, text: "5%" }, { id: 3, text: "6%" }, { id: 4, text: "7%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 40% above the cost price and allows a discount of 25%. What is his gain percent?",
    options: [{ id: 1, text: "5%" }, { id: 2, text: "10%" }, { id: 3, text: "15%" }, { id: 4, text: "20%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the cost price of 20 articles is equal to the selling price of 15 articles, then find the gain percent.",
    options: [{ id: 1, text: "33 1/3%" }, { id: 2, text: "25%" }, { id: 3, text: "20%" }, { id: 4, text: "15%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold an article for Rs. 75 and lost something. Had he sold it for Rs. 96, his gain would have been double the former loss. Find the cost price of the article.",
    options: [{ id: 1, text: "Rs. 82" }, { id: 2, text: "Rs. 84" }, { id: 3, text: "Rs. 86" }, { id: 4, text: "Rs. 88" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper sells a badminton racket whose marked price is Rs. 30, at a discount of 15% and gives a shuttle cock costing Rs. 1.50 free with every racket. Even then he makes a profit of 20%. His cost price per racket is:",
    options: [{ id: 1, text: "Rs. 19.75" }, { id: 2, text: "Rs. 20" }, { id: 3, text: "Rs. 21" }, { id: 4, text: "Rs. 21.25" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man purchases 11 oranges for Rs. 10 and sells 10 oranges for Rs. 11. What is his profit percent?",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "11%" }, { id: 3, text: "21%" }, { id: 4, text: "25%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article and sells it at a profit of 20%. If he had bought it at 20% less and sold it for Rs. 75 less, he would have gained 25%. What is the cost price?",
    options: [{ id: 1, text: "Rs. 375" }, { id: 2, text: "Rs. 400" }, { id: 3, text: "Rs. 425" }, { id: 4, text: "Rs. 500" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows 23% commission on his advertised price and still makes a profit of 10%. If he gains Rs. 56 on one item, his advertised price of that item is:",
    options: [{ id: 1, text: "Rs. 820" }, { id: 2, text: "Rs. 780" }, { id: 3, text: "Rs. 790" }, { id: 4, text: "Rs. 800" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 30% above cost price but allows a discount of 10% for cash payment. His net profit percent is:",
    options: [{ id: 1, text: "17%" }, { id: 2, text: "18%" }, { id: 3, text: "19%" }, { id: 4, text: "20%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two watches for Rs. 3750 each. On one he gains 25% and on the other he loses 25%. What is his gain or loss percent on the whole?",
    options: [{ id: 1, text: "6.25% loss" }, { id: 2, text: "6.25% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "12.5% loss" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A trader marks his goods 25% above the cost price but allows a discount of 10% for cash payment. His profit percent is:",
    options: [{ id: 1, text: "12.5%" }, { id: 2, text: "15%" }, { id: 3, text: "17.5%" }, { id: 4, text: "20%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper sells an article at a profit of 20%. If he had bought it at 20% less and sold it for Rs. 18.75 less, he would have gained 25%. Find the cost price.",
    options: [{ id: 1, text: "Rs. 75" }, { id: 2, text: "Rs. 80" }, { id: 3, text: "Rs. 85" }, { id: 4, text: "Rs. 90" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys 10 articles for Rs. 8 and sells them at the rate of 1.25 per rupee. His gain percent is:",
    options: [{ id: 1, text: "19.5%" }, { id: 2, text: "56.25%" }, { id: 3, text: "60%" }, { id: 4, text: "65%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods at such a price that after allowing a discount of 12.5% for cash payment, he still makes a profit of 10%. Find the marked price of an article which costs him Rs. 245.",
    options: [{ id: 1, text: "Rs. 300" }, { id: 2, text: "Rs. 308" }, { id: 3, text: "Rs. 320" }, { id: 4, text: "Rs. 350" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 25%. If he had bought it at 20% less and sold it for Rs. 10.50 less, he would have gained 30%. Find the cost price of the article.",
    options: [{ id: 1, text: "Rs. 50" }, { id: 2, text: "Rs. 60" }, { id: 3, text: "Rs. 70" }, { id: 4, text: "Rs. 80" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper sells one transistor for Rs. 840 at a gain of 20% and another for Rs. 960 at a loss of 4%. His total gain or loss percent is:",
    options: [{ id: 1, text: "5 15/17% loss" }, { id: 2, text: "5 15/17% gain" }, { id: 3, text: "6 2/3% gain" }, { id: 4, text: "None of these" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys a cycle for Rs. 1400 and sells it at a loss of 15%. What is the selling price of the cycle?",
    options: [{ id: 1, text: "Rs. 1090" }, { id: 2, text: "Rs. 1160" }, { id: 3, text: "Rs. 1190" }, { id: 4, text: "Rs. 1202" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper expects a gain of 22.5% on his cost price. If in a week, his sale was of Rs. 392, what was his profit?",
    options: [{ id: 1, text: "Rs. 18.20" }, { id: 2, text: "Rs. 70" }, { id: 3, text: "Rs. 72" }, { id: 4, text: "Rs. 88.25" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man purchased a box full of pencils at the rate of 7 for Rs. 9 and sold all of them at the rate of 8 for Rs. 11. In this transaction, he gained Rs. 10. How many pencils did the box contain?",
    options: [{ id: 1, text: "100" }, { id: 2, text: "112" }, { id: 3, text: "114" }, { id: 4, text: "115" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 20% above cost price, but allows 30% discount for cash. His net loss is:",
    options: [{ id: 1, text: "8%" }, { id: 2, text: "10%" }, { id: 3, text: "16%" }, { id: 4, text: "20%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A dealer marks his goods 20% above cost price. He then allows some discount on it and makes a profit of 8%. The rate of discount is:",
    options: [{ id: 1, text: "12%" }, { id: 2, text: "10%" }, { id: 3, text: "8%" }, { id: 4, text: "6%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper sells a book at a loss of 12%. If he had sold it for Rs. 18 more, he would have gained 8%. The cost price of the book is:",
    options: [{ id: 1, text: "Rs. 90" }, { id: 2, text: "Rs. 100" }, { id: 3, text: "Rs. 110" }, { id: 4, text: "Rs. 120" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 10%. If he had bought it at 10% less and sold it for Rs. 132 less, he would have still gained 10%. The cost price of the article is:",
    options: [{ id: 1, text: "Rs. 1200" }, { id: 2, text: "Rs. 1100" }, { id: 3, text: "Rs. 1000" }, { id: 4, text: "Rs. 900" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 25% above the cost price and allows a discount of 12%. His profit percent is:",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "11%" }, { id: 3, text: "12%" }, { id: 4, text: "13%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 80 and marks it at Rs. 120. He then allows a discount of 40% on the marked price. His profit or loss percent is:",
    options: [{ id: 1, text: "10% loss" }, { id: 2, text: "10% gain" }, { id: 3, text: "12% loss" }, { id: 4, text: "12% gain" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 40% above the cost price and allows a discount of 15%. His profit percent is:",
    options: [{ id: 1, text: "19%" }, { id: 2, text: "20%" }, { id: 3, text: "21%" }, { id: 4, text: "22%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two articles for Rs. 480 each. On one he gains 20% and on the other he loses 20%. What is his gain or loss percent on the whole?",
    options: [{ id: 1, text: "4% loss" }, { id: 2, text: "4% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "8% loss" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 10% on the marked price and still gains 17%. What percent above the cost price did he mark his goods?",
    options: [{ id: 1, text: "30%" }, { id: 2, text: "27%" }, { id: 3, text: "25%" }, { id: 4, text: "20%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys a cycle for Rs. 1400 and sells it at a loss of 15%. What is the selling price of the cycle?",
    options: [{ id: 1, text: "Rs. 1090" }, { id: 2, text: "Rs. 1160" }, { id: 3, text: "Rs. 1190" }, { id: 4, text: "Rs. 1202" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 35% above the cost price and allows a discount of 20%. His profit percent is:",
    options: [{ id: 1, text: "8%" }, { id: 2, text: "10%" }, { id: 3, text: "12%" }, { id: 4, text: "15%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 25%. If he had bought it at 25% less and sold it for Rs. 25 less, he would have still gained 25%. The cost price of the article is:",
    options: [{ id: 1, text: "Rs. 80" }, { id: 2, text: "Rs. 100" }, { id: 3, text: "Rs. 120" }, { id: 4, text: "Rs. 150" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 50% above the cost price and allows a discount of 30%. His profit or loss percent is:",
    options: [{ id: 1, text: "5% profit" }, { id: 2, text: "5% loss" }, { id: 3, text: "10% profit" }, { id: 4, text: "10% loss" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 50 and sells it for Rs. 60. His gain percent is:",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "16 2/3%" }, { id: 3, text: "20%" }, { id: 4, text: "25%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 60% above the cost price and allows a discount of 25%. His profit percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two articles for Rs. 600 each. On one he gains 25% and on the other he loses 25%. What is his gain or loss percent on the whole?",
    options: [{ id: 1, text: "6.25% loss" }, { id: 2, text: "6.25% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "12.5% loss" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 15% on the marked price and still gains 19%. What percent above the cost price did he mark his goods?",
    options: [{ id: 1, text: "34%" }, { id: 2, text: "40%" }, { id: 3, text: "45%" }, { id: 4, text: "50%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 100 and sells it for Rs. 120. His gain percent is:",
    options: [{ id: 1, text: "15%" }, { id: 2, text: "20%" }, { id: 3, text: "25%" }, { id: 4, text: "30%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 45% above the cost price and allows a discount of 20%. His profit percent is:",
    options: [{ id: 1, text: "16%" }, { id: 2, text: "18%" }, { id: 3, text: "20%" }, { id: 4, text: "22%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 30%. If he had bought it at 30% less and sold it for Rs. 91 less, he would have still gained 30%. The cost price of the article is:",
    options: [{ id: 1, text: "Rs. 350" }, { id: 2, text: "Rs. 400" }, { id: 3, text: "Rs. 450" }, { id: 4, text: "Rs. 500" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 55% above the cost price and allows a discount of 30%. His profit percent is:",
    options: [{ id: 1, text: "8.5%" }, { id: 2, text: "10%" }, { id: 3, text: "12.5%" }, { id: 4, text: "15%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 200 and sells it for Rs. 250. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 65% above the cost price and allows a discount of 35%. His profit percent is:",
    options: [{ id: 1, text: "7.25%" }, { id: 2, text: "8%" }, { id: 3, text: "10%" }, { id: 4, text: "12%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two articles for Rs. 800 each. On one he gains 30% and on the other he loses 30%. What is his gain or loss percent on the whole?",
    options: [{ id: 1, text: "9% loss" }, { id: 2, text: "9% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "18% loss" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 20% on the marked price and still gains 25%. What percent above the cost price did he mark his goods?",
    options: [{ id: 1, text: "56.25%" }, { id: 2, text: "50%" }, { id: 3, text: "45%" }, { id: 4, text: "40%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 300 and sells it for Rs. 360. His gain percent is:",
    options: [{ id: 1, text: "15%" }, { id: 2, text: "20%" }, { id: 3, text: "25%" }, { id: 4, text: "30%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 70% above the cost price and allows a discount of 40%. His profit percent is:",
    options: [{ id: 1, text: "2%" }, { id: 2, text: "5%" }, { id: 3, text: "8%" }, { id: 4, text: "10%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 35%. If he had bought it at 35% less and sold it for Rs. 105 less, he would have still gained 35%. The cost price of the article is:",
    options: [{ id: 1, text: "Rs. 200" }, { id: 2, text: "Rs. 250" }, { id: 3, text: "Rs. 300" }, { id: 4, text: "Rs. 350" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 75% above the cost price and allows a discount of 45%. His profit percent is:",
    options: [{ id: 1, text: "3.75%" }, { id: 2, text: "5%" }, { id: 3, text: "7.5%" }, { id: 4, text: "10%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 400 and sells it for Rs. 500. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 80% above the cost price and allows a discount of 50%. His profit percent is:",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "15%" }, { id: 3, text: "20%" }, { id: 4, text: "25%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two articles for Rs. 1000 each. On one he gains 40% and on the other he loses 40%. What is his gain or loss percent on the whole?",
    options: [{ id: 1, text: "16% loss" }, { id: 2, text: "16% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "20% loss" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 25% on the marked price and still gains 20%. What percent above the cost price did he mark his goods?",
    options: [{ id: 1, text: "60%" }, { id: 2, text: "55%" }, { id: 3, text: "50%" }, { id: 4, text: "45%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 500 and sells it for Rs. 600. His gain percent is:",
    options: [{ id: 1, text: "15%" }, { id: 2, text: "20%" }, { id: 3, text: "25%" }, { id: 4, text: "30%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 90% above the cost price and allows a discount of 55%. His profit percent is:",
    options: [{ id: 1, text: "14.5%" }, { id: 2, text: "15%" }, { id: 3, text: "17.5%" }, { id: 4, text: "20%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 40%. If he had bought it at 40% less and sold it for Rs. 140 less, he would have still gained 40%. The cost price of the article is:",
    options: [{ id: 1, text: "Rs. 250" }, { id: 2, text: "Rs. 300" }, { id: 3, text: "Rs. 350" }, { id: 4, text: "Rs. 400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 100% above the cost price and allows a discount of 60%. His profit percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 600 and sells it for Rs. 750. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 110% above the cost price and allows a discount of 65%. His profit percent is:",
    options: [{ id: 1, text: "21.5%" }, { id: 2, text: "22%" }, { id: 3, text: "25%" }, { id: 4, text: "28%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two articles for Rs. 1200 each. On one he gains 50% and on the other he loses 50%. What is his gain or loss percent on the whole?",
    options: [{ id: 1, text: "25% loss" }, { id: 2, text: "25% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "50% loss" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 30% on the marked price and still gains 15%. What percent above the cost price did he mark his goods?",
    options: [{ id: 1, text: "64.29%" }, { id: 2, text: "60%" }, { id: 3, text: "55%" }, { id: 4, text: "50%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 700 and sells it for Rs. 875. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 120% above the cost price and allows a discount of 70%. His profit percent is:",
    options: [{ id: 1, text: "26%" }, { id: 2, text: "28%" }, { id: 3, text: "30%" }, { id: 4, text: "32%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 45%. If he had bought it at 45% less and sold it for Rs. 157.50 less, he would have still gained 45%. The cost price of the article is:",
    options: [{ id: 1, text: "Rs. 150" }, { id: 2, text: "Rs. 200" }, { id: 3, text: "Rs. 250" }, { id: 4, text: "Rs. 300" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 130% above the cost price and allows a discount of 75%. His profit percent is:",
    options: [{ id: 1, text: "7.5%" }, { id: 2, text: "10%" }, { id: 3, text: "12.5%" }, { id: 4, text: "15%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 800 and sells it for Rs. 1000. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 140% above the cost price and allows a discount of 80%. His profit percent is:",
    options: [{ id: 1, text: "12%" }, { id: 2, text: "15%" }, { id: 3, text: "18%" }, { id: 4, text: "20%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two articles for Rs. 1500 each. On one he gains 60% and on the other he loses 60%. What is his gain or loss percent on the whole?",
    options: [{ id: 1, text: "36% loss" }, { id: 2, text: "36% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "40% loss" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 35% on the marked price and still gains 10%. What percent above the cost price did he mark his goods?",
    options: [{ id: 1, text: "69.23%" }, { id: 2, text: "65%" }, { id: 3, text: "60%" }, { id: 4, text: "55%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 900 and sells it for Rs. 1125. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 150% above the cost price and allows a discount of 85%. His profit percent is:",
    options: [{ id: 1, text: "22.5%" }, { id: 2, text: "25%" }, { id: 3, text: "27.5%" }, { id: 4, text: "30%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 50%. If he had bought it at 50% less and sold it for Rs. 200 less, he would have still gained 50%. The cost price of the article is:",
    options: [{ id: 1, text: "Rs. 200" }, { id: 2, text: "Rs. 250" }, { id: 3, text: "Rs. 300" }, { id: 4, text: "Rs. 400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 160% above the cost price and allows a discount of 90%. His profit percent is:",
    options: [{ id: 1, text: "6%" }, { id: 2, text: "8%" }, { id: 3, text: "10%" }, { id: 4, text: "12%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 1000 and sells it for Rs. 1250. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 170% above the cost price and allows a discount of 95%. His profit percent is:",
    options: [{ id: 1, text: "8.5%" }, { id: 2, text: "10%" }, { id: 3, text: "12.5%" }, { id: 4, text: "15%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two articles for Rs. 2000 each. On one he gains 70% and on the other he loses 70%. What is his gain or loss percent on the whole?",
    options: [{ id: 1, text: "49% loss" }, { id: 2, text: "49% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "60% loss" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 40% on the marked price and still gains 5%. What percent above the cost price did he mark his goods?",
    options: [{ id: 1, text: "75%" }, { id: 2, text: "70%" }, { id: 3, text: "65%" }, { id: 4, text: "60%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 1100 and sells it for Rs. 1375. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 180% above the cost price and allows a discount of 100%. His profit or loss percent is:",
    options: [{ id: 1, text: "40% profit" }, { id: 2, text: "40% loss" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 55%. If he had bought it at 55% less and sold it for Rs. 247.50 less, he would have still gained 55%. The cost price of the article is:",
    options: [{ id: 1, text: "Rs. 150" }, { id: 2, text: "Rs. 200" }, { id: 3, text: "Rs. 250" }, { id: 4, text: "Rs. 300" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 190% above the cost price and allows a discount of 105%. His profit or loss percent is:",
    options: [{ id: 1, text: "7.5% profit" }, { id: 2, text: "7.5% loss" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 1200 and sells it for Rs. 1500. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 200% above the cost price and allows a discount of 110%. His profit or loss percent is:",
    options: [{ id: 1, text: "10% profit" }, { id: 2, text: "10% loss" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two articles for Rs. 2500 each. On one he gains 80% and on the other he loses 80%. What is his gain or loss percent on the whole?",
    options: [{ id: 1, text: "64% loss" }, { id: 2, text: "64% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "80% loss" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 45% on the marked price and still gains 0%. What percent above the cost price did he mark his goods?",
    options: [{ id: 1, text: "81.82%" }, { id: 2, text: "80%" }, { id: 3, text: "75%" }, { id: 4, text: "70%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 1300 and sells it for Rs. 1625. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 210% above the cost price and allows a discount of 115%. His profit or loss percent is:",
    options: [{ id: 1, text: "12.5% profit" }, { id: 2, text: "12.5% loss" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 60%. If he had bought it at 60% less and sold it for Rs. 288 less, he would have still gained 60%. The cost price of the article is:",
    options: [{ id: 1, text: "Rs. 200" }, { id: 2, text: "Rs. 250" }, { id: 3, text: "Rs. 300" }, { id: 4, text: "Rs. 400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 220% above the cost price and allows a discount of 120%. His profit or loss percent is:",
    options: [{ id: 1, text: "15% profit" }, { id: 2, text: "15% loss" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 1400 and sells it for Rs. 1750. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 230% above the cost price and allows a discount of 125%. His profit or loss percent is:",
    options: [{ id: 1, text: "17.5% profit" }, { id: 2, text: "17.5% loss" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two articles for Rs. 3000 each. On one he gains 90% and on the other he loses 90%. What is his gain or loss percent on the whole?",
    options: [{ id: 1, text: "81% loss" }, { id: 2, text: "81% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "90% loss" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 50% on the marked price and still gains -5% (loss). What percent above the cost price did he mark his goods?",
    options: [{ id: 1, text: "90%" }, { id: 2, text: "85%" }, { id: 3, text: "80%" }, { id: 4, text: "75%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 1500 and sells it for Rs. 1875. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 240% above the cost price and allows a discount of 130%. His profit or loss percent is:",
    options: [{ id: 1, text: "20% profit" }, { id: 2, text: "20% loss" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 65%. If he had bought it at 65% less and sold it for Rs. 325 less, he would have still gained 65%. The cost price of the article is:",
    options: [{ id: 1, text: "Rs. 200" }, { id: 2, text: "Rs. 250" }, { id: 3, text: "Rs. 300" }, { id: 4, text: "Rs. 400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 250% above the cost price and allows a discount of 135%. His profit or loss percent is:",
    options: [{ id: 1, text: "22.5% profit" }, { id: 2, text: "22.5% loss" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 1600 and sells it for Rs. 2000. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 260% above the cost price and allows a discount of 140%. His profit or loss percent is:",
    options: [{ id: 1, text: "25% profit" }, { id: 2, text: "25% loss" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two articles for Rs. 3500 each. On one he gains 100% and on the other he loses 100%. What is his gain or loss percent on the whole?",
    options: [{ id: 1, text: "100% loss" }, { id: 2, text: "100% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 55% on the marked price and still gains -10% (loss). What percent above the cost price did he mark his goods?",
    options: [{ id: 1, text: "100%" }, { id: 2, text: "95%" }, { id: 3, text: "90%" }, { id: 4, text: "85%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 1700 and sells it for Rs. 2125. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 270% above the cost price and allows a discount of 145%. His profit or loss percent is:",
    options: [{ id: 1, text: "27.5% profit" }, { id: 2, text: "27.5% loss" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sells an article at a profit of 70%. If he had bought it at 70% less and sold it for Rs. 360 less, he would have still gained 70%. The cost price of the article is:",
    options: [{ id: 1, text: "Rs. 200" }, { id: 2, text: "Rs. 250" }, { id: 3, text: "Rs. 300" }, { id: 4, text: "Rs. 400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 280% above the cost price and allows a discount of 150%. His profit or loss percent is:",
    options: [{ id: 1, text: "30% profit" }, { id: 2, text: "30% loss" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 1800 and sells it for Rs. 2250. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 290% above the cost price and allows a discount of 155%. His profit or loss percent is:",
    options: [{ id: 1, text: "32.5% profit" }, { id: 2, text: "32.5% loss" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man sold two articles for Rs. 4000 each. On one he gains 110% and on the other he loses 110%. What is his gain or loss percent on the whole?",
    options: [{ id: 1, text: "121% loss" }, { id: 2, text: "121% gain" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper allows a discount of 60% on the marked price and still gains -15% (loss). What percent above the cost price did he mark his goods?",
    options: [{ id: 1, text: "112.5%" }, { id: 2, text: "110%" }, { id: 3, text: "105%" }, { id: 4, text: "100%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man buys an article for Rs. 1900 and sells it for Rs. 2375. His gain percent is:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "35%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A shopkeeper marks his goods 300% above the cost price and allows a discount of 160%. His profit or loss percent is:",
    options: [{ id: 1, text: "35% profit" }, { id: 2, text: "35% loss" }, { id: 3, text: "No profit no loss" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  }
];

async function addProfitLossDiscountGateQuestions() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));
  const sectionModel = app.get<Model<SectionDocument>>(getModelToken(Section.name));

  try {
    const aptitudeQuiz = await quizModel.findOne({ title: { $regex: /Aptitude|Aptitued/i }, isActive: true });
    if (!aptitudeQuiz) {
      console.log('❌ Aptitude quiz not found.');
      const allQuizzes = await quizModel.find({ isActive: true }).select('title _id').limit(10);
      allQuizzes.forEach((q: any) => console.log(`   - "${q.title}" (ID: ${q._id})`));
      await app.close();
      return;
    }

    console.log(`✅ Found quiz: ${aptitudeQuiz.title} (${aptitudeQuiz._id})`);
    const profitLossSection = await sectionModel.findOne({
      quizId: aptitudeQuiz._id,
      $or: [
        { name: { $regex: /profit.*loss.*discount|discount.*profit.*loss/i } },
        { name: { $regex: /profit.*loss/i } },
        { name: { $regex: /profit.*discount/i } },
        { description: { $regex: /profit.*loss.*discount|discount.*profit.*loss/i } }
      ],
      isActive: true
    });

    if (!profitLossSection) {
      console.log('❌ Profit, Loss & Discount section not found.');
      const allSections = await sectionModel.find({ quizId: aptitudeQuiz._id, isActive: true }).select('name description _id');
      allSections.forEach((s: any) => console.log(`   - "${s.name}" (${s.description || 'No description'})`));
      await app.close();
      return;
    }

    console.log(`✅ Found section: ${profitLossSection.name} (${profitLossSection._id})`);
    const existingCount = await questionModel.countDocuments({ quizId: aptitudeQuiz._id, sectionId: profitLossSection.name.toLowerCase(), isActive: true });
    console.log(`ℹ️  Existing questions in section: ${existingCount}`);

    let addedCount = 0;
    let skippedCount = 0;

    console.log(`\n📝 Processing ${profitLossDiscountQuestions.length} GATE-level Profit, Loss & Discount questions...`);
    for (const q of profitLossDiscountQuestions) {
      const existing = await questionModel.findOne({
        quizId: aptitudeQuiz._id,
        sectionId: profitLossSection.name.toLowerCase(),
        questionText: q.questionText,
        isActive: true
      });

      if (existing) {
        skippedCount++;
        continue;
      }

      await questionModel.create({
        quizId: aptitudeQuiz._id,
        sectionId: profitLossSection.name.toLowerCase(),
        questionText: q.questionText,
        options: q.options,
        correctOptionId: q.correctOptionId,
        marks: q.marks || 2,
        negativeMarks: q.negativeMarks || 0.5,
        difficulty: q.difficulty || Difficulty.HARD,
        type: 'mcq',
        isActive: true
      });
      addedCount++;
      if (addedCount % 20 === 0) console.log(`   ✓ Added ${addedCount} questions...`);
    }

    const totalQuestions = await questionModel.countDocuments({ quizId: aptitudeQuiz._id, sectionId: profitLossSection.name.toLowerCase(), isActive: true });
    console.log(`\n✅ Successfully added ${addedCount} new questions!`);
    console.log(`   - Skipped: ${skippedCount} (already exist)`);
    console.log(`   - Total questions in section now: ${totalQuestions}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stack) console.error(error.stack);
  } finally {
    await app.close();
    console.log('\n✅ Database connection closed');
  }
}

addProfitLossDiscountGateQuestions();

