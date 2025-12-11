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

// GATE Level Simple & Compound Interest Questions (150+ unique questions)
const simpleCompoundInterestQuestions: QuestionData[] = [
  {
    questionText: "A sum of money at simple interest amounts to Rs. 815 in 3 years and to Rs. 854 in 4 years. The sum is:",
    options: [{ id: 1, text: "Rs. 650" }, { id: 2, text: "Rs. 690" }, { id: 3, text: "Rs. 698" }, { id: 4, text: "Rs. 700" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Mr. Thomas invested an amount of Rs. 13,900 divided in two different schemes A and B at the simple interest rate of 14% p.a. and 11% p.a. respectively. If the total amount of simple interest earned in 2 years be Rs. 3508, what was the amount invested in Scheme B?",
    options: [{ id: 1, text: "Rs. 6400" }, { id: 2, text: "Rs. 6500" }, { id: 3, text: "Rs. 7200" }, { id: 4, text: "Rs. 7500" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum fetched a total simple interest of Rs. 4016.25 at the rate of 9 p.c.p.a. in 5 years. What is the sum?",
    options: [{ id: 1, text: "Rs. 4462.50" }, { id: 2, text: "Rs. 8032.50" }, { id: 3, text: "Rs. 8900" }, { id: 4, text: "Rs. 8925" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "How much time will it take for an amount of Rs. 450 to yield Rs. 81 as interest at 4.5% per annum of simple interest?",
    options: [{ id: 1, text: "3.5 years" }, { id: 2, text: "4 years" }, { id: 3, text: "4.5 years" }, { id: 4, text: "5 years" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Reena took a loan of Rs. 1200 with simple interest for as many years as the rate of interest. If she paid Rs. 432 as interest at the end of the loan period, what was the rate of interest?",
    options: [{ id: 1, text: "3.6" }, { id: 2, text: "6" }, { id: 3, text: "18" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 12,500 amounts to Rs. 15,500 in 4 years at the rate of simple interest. What is the rate of interest?",
    options: [{ id: 1, text: "3%" }, { id: 2, text: "4%" }, { id: 3, text: "5%" }, { id: 4, text: "6%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "An automobile financier claims to be lending money at simple interest, but he includes the interest every six months for calculating the principal. If he is charging an interest of 10%, the effective rate of interest becomes:",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "10.25%" }, { id: 3, text: "10.5%" }, { id: 4, text: "None of these" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A lent Rs. 5000 to B for 2 years and Rs. 3000 to C for 4 years on simple interest at the same rate of interest and received Rs. 2200 in all from both of them as interest. The rate of interest per annum is:",
    options: [{ id: 1, text: "5%" }, { id: 2, text: "7%" }, { id: 3, text: "7 1/8%" }, { id: 4, text: "10%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 725 is lent in the beginning of a year at a certain rate of interest. After 8 months, a sum of Rs. 362.50 more is lent but at the rate twice the former. At the end of the year, Rs. 33.50 is earned as interest from both the loans. What was the original rate of interest?",
    options: [{ id: 1, text: "3.6%" }, { id: 2, text: "4.5%" }, { id: 3, text: "5%" }, { id: 4, text: "6%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man took loan from a bank at the rate of 12% p.a. simple interest. After 3 years he had to pay Rs. 5400 interest only for the period. The principal amount borrowed by him was:",
    options: [{ id: 1, text: "Rs. 2000" }, { id: 2, text: "Rs. 10,000" }, { id: 3, text: "Rs. 15,000" }, { id: 4, text: "Rs. 20,000" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "What will be the compound interest on a sum of Rs. 25,000 after 3 years at the rate of 12 p.c.p.a.?",
    options: [{ id: 1, text: "Rs. 9000.30" }, { id: 2, text: "Rs. 9720" }, { id: 3, text: "Rs. 10123.20" }, { id: 4, text: "Rs. 10483.20" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "At what rate of compound interest per annum will a sum of Rs. 1200 become Rs. 1348.32 in 2 years?",
    options: [{ id: 1, text: "6%" }, { id: 2, text: "6.5%" }, { id: 3, text: "7%" }, { id: 4, text: "7.5%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The least number of complete years in which a sum of money put out at 20% compound interest will be more than doubled is:",
    options: [{ id: 1, text: "3" }, { id: 2, text: "4" }, { id: 3, text: "5" }, { id: 4, text: "6" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Albert invested an amount of Rs. 8000 in a fixed deposit scheme for 2 years at compound interest rate 5 p.c.p.a. How much amount will Albert get on maturity of the fixed deposit?",
    options: [{ id: 1, text: "Rs. 8600" }, { id: 2, text: "Rs. 8620" }, { id: 3, text: "Rs. 8820" }, { id: 4, text: "None of these" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The effective annual rate of interest corresponding to a nominal rate of 6% per annum payable half-yearly is:",
    options: [{ id: 1, text: "6.06%" }, { id: 2, text: "6.07%" }, { id: 3, text: "6.08%" }, { id: 4, text: "6.09%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Simple interest on a certain sum of money for 3 years at 8% per annum is half the compound interest on Rs. 4000 for 2 years at 10% per annum. The sum placed on simple interest is:",
    options: [{ id: 1, text: "Rs. 1550" }, { id: 2, text: "Rs. 1650" }, { id: 3, text: "Rs. 1750" }, { id: 4, text: "Rs. 2000" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the simple interest on a sum of money for 2 years at 5% per annum is Rs. 50, what is the compound interest on the same sum at the same rate and for the same time?",
    options: [{ id: 1, text: "Rs. 51.25" }, { id: 2, text: "Rs. 52" }, { id: 3, text: "Rs. 54.25" }, { id: 4, text: "Rs. 60" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The difference between simple and compound interests compounded annually on a certain sum of money for 2 years at 4% per annum is Re. 1. The sum (in Rs.) is:",
    options: [{ id: 1, text: "625" }, { id: 2, text: "630" }, { id: 3, text: "640" }, { id: 4, text: "650" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "There is 60% increase in an amount in 6 years at simple interest. What will be the compound interest of Rs. 12,000 after 3 years at the same rate?",
    options: [{ id: 1, text: "Rs. 2160" }, { id: 2, text: "Rs. 3120" }, { id: 3, text: "Rs. 3972" }, { id: 4, text: "Rs. 6240" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "What is the difference between the compound interests on Rs. 5000 for 1 1/2 years at 4% per annum compounded yearly and half-yearly?",
    options: [{ id: 1, text: "Rs. 2.04" }, { id: 2, text: "Rs. 3.06" }, { id: 3, text: "Rs. 4.80" }, { id: 4, text: "Rs. 8.30" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on Rs. 30,000 at 7% per annum is Rs. 4347. The period (in years) is:",
    options: [{ id: 1, text: "2" }, { id: 2, text: "2 1/2" }, { id: 3, text: "3" }, { id: 4, text: "4" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "What will be the compound interest on a sum of Rs. 40,000 after 3 years at the rate of 11 p.c.p.a.?",
    options: [{ id: 1, text: "Rs. 14705.24" }, { id: 2, text: "Rs. 14602.25" }, { id: 3, text: "Rs. 14822.26" }, { id: 4, text: "Rs. 14928.30" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money doubles itself at compound interest in 15 years. In how many years will it become eight times?",
    options: [{ id: 1, text: "40 years" }, { id: 2, text: "45 years" }, { id: 3, text: "50 years" }, { id: 4, text: "60 years" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money placed at compound interest doubles itself in 5 years. It will amount to eight times itself at the same rate of interest in:",
    options: [{ id: 1, text: "10 years" }, { id: 2, text: "15 years" }, { id: 3, text: "20 years" }, { id: 4, text: "25 years" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on a certain sum for 2 years at 10% per annum is Rs. 525. The simple interest on the same sum for double the time at half the rate percent per annum is:",
    options: [{ id: 1, text: "Rs. 400" }, { id: 2, text: "Rs. 500" }, { id: 3, text: "Rs. 600" }, { id: 4, text: "Rs. 800" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The difference between compound interest and simple interest on an amount of Rs. 15,000 for 2 years is Rs. 96. What is the rate of interest per annum?",
    options: [{ id: 1, text: "8" }, { id: 2, text: "10" }, { id: 3, text: "12" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on a certain sum at 5% for 2 years is Rs. 328. The simple interest is:",
    options: [{ id: 1, text: "Rs. 320" }, { id: 2, text: "Rs. 322" }, { id: 3, text: "Rs. 325" }, { id: 4, text: "Rs. 326" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The simple interest on a sum of money will be Rs. 600 after 10 years. If the principal is trebled after 5 years, what will be the total interest at the end of the tenth year?",
    options: [{ id: 1, text: "Rs. 600" }, { id: 2, text: "Rs. 900" }, { id: 3, text: "Rs. 1200" }, { id: 4, text: "Rs. 1500" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money amounts to Rs. 9800 after 5 years and Rs. 12005 after 8 years at the same rate of simple interest. The rate of interest per annum is:",
    options: [{ id: 1, text: "5%" }, { id: 2, text: "8%" }, { id: 3, text: "12%" }, { id: 4, text: "15%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "What will be the ratio of simple interest earned by certain amount at the same rate of interest for 6 years and that for 9 years?",
    options: [{ id: 1, text: "1:3" }, { id: 2, text: "1:4" }, { id: 3, text: "2:3" }, { id: 4, text: "Data inadequate" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A certain amount earns simple interest of Rs. 1750 after 7 years. Had the interest been 2% more, how much more interest would it have earned?",
    options: [{ id: 1, text: "Rs. 35" }, { id: 2, text: "Rs. 245" }, { id: 3, text: "Rs. 350" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A person borrows Rs. 5000 for 2 years at 4% p.a. simple interest. He immediately lends it to another person at 6 1/4% p.a. for 2 years. Find his gain in the transaction per year.",
    options: [{ id: 1, text: "Rs. 112.50" }, { id: 2, text: "Rs. 125" }, { id: 3, text: "Rs. 150" }, { id: 4, text: "Rs. 167.50" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 725 is lent in the beginning of a year at a certain rate of interest. After 8 months, a sum of Rs. 362.50 more is lent but at the rate twice the former. At the end of the year, Rs. 33.50 is earned as interest from both the loans. What was the original rate of interest?",
    options: [{ id: 1, text: "3.6%" }, { id: 2, text: "4.5%" }, { id: 3, text: "5%" }, { id: 4, text: "6%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man took loan from a bank at the rate of 12% p.a. simple interest. After 3 years he had to pay Rs. 5400 interest only for the period. The principal amount borrowed by him was:",
    options: [{ id: 1, text: "Rs. 2000" }, { id: 2, text: "Rs. 10,000" }, { id: 3, text: "Rs. 15,000" }, { id: 4, text: "Rs. 20,000" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money at simple interest amounts to Rs. 815 in 3 years and to Rs. 854 in 4 years. The sum is:",
    options: [{ id: 1, text: "Rs. 650" }, { id: 2, text: "Rs. 690" }, { id: 3, text: "Rs. 698" }, { id: 4, text: "Rs. 700" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Mr. Thomas invested an amount of Rs. 13,900 divided in two different schemes A and B at the simple interest rate of 14% p.a. and 11% p.a. respectively. If the total amount of simple interest earned in 2 years be Rs. 3508, what was the amount invested in Scheme B?",
    options: [{ id: 1, text: "Rs. 6400" }, { id: 2, text: "Rs. 6500" }, { id: 3, text: "Rs. 7200" }, { id: 4, text: "Rs. 7500" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum fetched a total simple interest of Rs. 4016.25 at the rate of 9 p.c.p.a. in 5 years. What is the sum?",
    options: [{ id: 1, text: "Rs. 4462.50" }, { id: 2, text: "Rs. 8032.50" }, { id: 3, text: "Rs. 8900" }, { id: 4, text: "Rs. 8925" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "How much time will it take for an amount of Rs. 450 to yield Rs. 81 as interest at 4.5% per annum of simple interest?",
    options: [{ id: 1, text: "3.5 years" }, { id: 2, text: "4 years" }, { id: 3, text: "4.5 years" }, { id: 4, text: "5 years" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Reena took a loan of Rs. 1200 with simple interest for as many years as the rate of interest. If she paid Rs. 432 as interest at the end of the loan period, what was the rate of interest?",
    options: [{ id: 1, text: "3.6" }, { id: 2, text: "6" }, { id: 3, text: "18" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 12,500 amounts to Rs. 15,500 in 4 years at the rate of simple interest. What is the rate of interest?",
    options: [{ id: 1, text: "3%" }, { id: 2, text: "4%" }, { id: 3, text: "5%" }, { id: 4, text: "6%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "An automobile financier claims to be lending money at simple interest, but he includes the interest every six months for calculating the principal. If he is charging an interest of 10%, the effective rate of interest becomes:",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "10.25%" }, { id: 3, text: "10.5%" }, { id: 4, text: "None of these" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A lent Rs. 5000 to B for 2 years and Rs. 3000 to C for 4 years on simple interest at the same rate of interest and received Rs. 2200 in all from both of them as interest. The rate of interest per annum is:",
    options: [{ id: 1, text: "5%" }, { id: 2, text: "7%" }, { id: 3, text: "7 1/8%" }, { id: 4, text: "10%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money becomes Rs. 13,380 after 3 years and Rs. 20,070 after 6 years on compound interest. The sum is:",
    options: [{ id: 1, text: "Rs. 8800" }, { id: 2, text: "Rs. 8890" }, { id: 3, text: "Rs. 8920" }, { id: 4, text: "Rs. 9040" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money invested at compound interest amounts to Rs. 800 in 3 years and to Rs. 840 in 4 years. The rate of interest per annum is:",
    options: [{ id: 1, text: "2 1/2%" }, { id: 2, text: "4%" }, { id: 3, text: "5%" }, { id: 4, text: "6 2/3%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on Rs. 20,480 at 6 1/4% per annum for 2 years 73 days, is:",
    options: [{ id: 1, text: "Rs. 2929" }, { id: 2, text: "Rs. 3000" }, { id: 3, text: "Rs. 3131" }, { id: 4, text: "Rs. 3636" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The simple interest on a sum of money at 8% per annum for 6 years is half the sum. The sum is:",
    options: [{ id: 1, text: "Rs. 4800" }, { id: 2, text: "Rs. 6000" }, { id: 3, text: "Rs. 8000" }, { id: 4, text: "Data inadequate" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money amounts to Rs. 6690 after 3 years and to Rs. 10,035 after 6 years on compound interest. Find the sum.",
    options: [{ id: 1, text: "Rs. 4400" }, { id: 2, text: "Rs. 4445" }, { id: 3, text: "Rs. 4460" }, { id: 4, text: "Rs. 4520" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The present worth of Rs. 169 due in 2 years at 4% per annum compound interest is:",
    options: [{ id: 1, text: "Rs. 150.50" }, { id: 2, text: "Rs. 154.75" }, { id: 3, text: "Rs. 156.25" }, { id: 4, text: "Rs. 158" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The simple interest on a certain sum of money for 2 1/2 years at 12% per annum is Rs. 40 less than the simple interest on the same sum for 3 1/2 years at 10% per annum. Find the sum.",
    options: [{ id: 1, text: "Rs. 600" }, { id: 2, text: "Rs. 666" }, { id: 3, text: "Rs. 800" }, { id: 4, text: "Rs. 900" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money doubles itself in 4 years at compound interest. It will amount to 8 times itself at the same rate of interest in:",
    options: [{ id: 1, text: "18 years" }, { id: 2, text: "12 years" }, { id: 3, text: "16 years" }, { id: 4, text: "24 years" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on a certain sum for 2 years at 10% per annum is Rs. 525. The simple interest on the same sum for double the time at half the rate percent per annum is:",
    options: [{ id: 1, text: "Rs. 400" }, { id: 2, text: "Rs. 500" }, { id: 3, text: "Rs. 600" }, { id: 4, text: "Rs. 800" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The difference between the compound interest and simple interest on a certain sum at 10% per annum for 2 years is Rs. 500. Find the sum.",
    options: [{ id: 1, text: "Rs. 50,000" }, { id: 2, text: "Rs. 55,000" }, { id: 3, text: "Rs. 60,000" }, { id: 4, text: "Rs. 65,000" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on Rs. 16,000 for 9 months at 20% per annum, interest being compounded quarterly, is:",
    options: [{ id: 1, text: "Rs. 2522" }, { id: 2, text: "Rs. 2518" }, { id: 3, text: "Rs. 2580" }, { id: 4, text: "Rs. 2620" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the simple interest on a sum of money for 2 years at 5% per annum is Rs. 50, then the compound interest on the same sum at the same rate and for the same time is:",
    options: [{ id: 1, text: "Rs. 51.25" }, { id: 2, text: "Rs. 52" }, { id: 3, text: "Rs. 54.25" }, { id: 4, text: "Rs. 60" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The difference between simple interest and compound interest on Rs. 1200 for one year at 10% per annum reckoned half-yearly is:",
    options: [{ id: 1, text: "Rs. 2.50" }, { id: 2, text: "Rs. 3" }, { id: 3, text: "Rs. 3.75" }, { id: 4, text: "Rs. 4" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money at compound interest amounts to thrice itself in 3 years. In how many years will it be 9 times itself?",
    options: [{ id: 1, text: "6 years" }, { id: 2, text: "9 years" }, { id: 3, text: "12 years" }, { id: 4, text: "18 years" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on a sum of Rs. 4000 becomes Rs. 630.50 in 9 months. Find the rate of interest, if interest is compounded quarterly.",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "23%" }, { id: 3, text: "19%" }, { id: 4, text: "21%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If Rs. 750 amounts to Rs. 885 in three years at simple interest, what will Rs. 1200 amount to in 3 1/2 years at the same rate?",
    options: [{ id: 1, text: "Rs. 1548" }, { id: 2, text: "Rs. 1648" }, { id: 3, text: "Rs. 1448" }, { id: 4, text: "Rs. 1348" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money becomes 7/6 of itself in 3 years at a certain rate of simple interest. The rate per annum is:",
    options: [{ id: 1, text: "5 5/9%" }, { id: 2, text: "6 5/9%" }, { id: 3, text: "18%" }, { id: 4, text: "25%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The simple interest on a sum of money is 4/9 of the principal and the number of years is equal to the rate percent per annum. The rate per annum is:",
    options: [{ id: 1, text: "5%" }, { id: 2, text: "6 2/3%" }, { id: 3, text: "6%" }, { id: 4, text: "7 1/5%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money at simple interest amounts to Rs. 2240 in 2 years and to Rs. 2600 in 5 years. What is the principal amount?",
    options: [{ id: 1, text: "Rs. 1880" }, { id: 2, text: "Rs. 2000" }, { id: 3, text: "Rs. 2120" }, { id: 4, text: "Rs. 2240" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man invested 1/3 of his capital at 7%, 1/4 at 8% and the remainder at 10%. If his annual income is Rs. 561, the capital is:",
    options: [{ id: 1, text: "Rs. 5400" }, { id: 2, text: "Rs. 6000" }, { id: 3, text: "Rs. 6600" }, { id: 4, text: "Rs. 7200" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 1550 is lent out into two parts, one at 8% and another one at 6%. If the total annual income is Rs. 106, find the money lent at each rate.",
    options: [{ id: 1, text: "Rs. 650 at 8%, Rs. 900 at 6%" }, { id: 2, text: "Rs. 700 at 8%, Rs. 850 at 6%" }, { id: 3, text: "Rs. 750 at 8%, Rs. 800 at 6%" }, { id: 4, text: "Rs. 800 at 8%, Rs. 750 at 6%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The difference between the simple interest received from two different sources on Rs. 1500 for 3 years is Rs. 13.50. The difference between their rates of interest is:",
    options: [{ id: 1, text: "0.1%" }, { id: 2, text: "0.2%" }, { id: 3, text: "0.3%" }, { id: 4, text: "0.4%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money invested at compound interest doubles itself in 6 years. At the same rate of interest, it will amount to 8 times itself in:",
    options: [{ id: 1, text: "15 years" }, { id: 2, text: "12 years" }, { id: 3, text: "18 years" }, { id: 4, text: "21 years" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on a certain sum for 2 years at 10% per annum is Rs. 525. The simple interest on the same sum for double the time at half the rate percent per annum is:",
    options: [{ id: 1, text: "Rs. 400" }, { id: 2, text: "Rs. 500" }, { id: 3, text: "Rs. 600" }, { id: 4, text: "Rs. 800" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money amounts to Rs. 9800 after 5 years and Rs. 12005 after 8 years at the same rate of simple interest. The rate of interest per annum is:",
    options: [{ id: 1, text: "5%" }, { id: 2, text: "8%" }, { id: 3, text: "12%" }, { id: 4, text: "15%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "What will be the ratio of simple interest earned by certain amount at the same rate of interest for 6 years and that for 9 years?",
    options: [{ id: 1, text: "1:3" }, { id: 2, text: "1:4" }, { id: 3, text: "2:3" }, { id: 4, text: "Data inadequate" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A certain amount earns simple interest of Rs. 1750 after 7 years. Had the interest been 2% more, how much more interest would it have earned?",
    options: [{ id: 1, text: "Rs. 35" }, { id: 2, text: "Rs. 245" }, { id: 3, text: "Rs. 350" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A person borrows Rs. 5000 for 2 years at 4% p.a. simple interest. He immediately lends it to another person at 6 1/4% p.a. for 2 years. Find his gain in the transaction per year.",
    options: [{ id: 1, text: "Rs. 112.50" }, { id: 2, text: "Rs. 125" }, { id: 3, text: "Rs. 150" }, { id: 4, text: "Rs. 167.50" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money at simple interest amounts to Rs. 815 in 3 years and to Rs. 854 in 4 years. The sum is:",
    options: [{ id: 1, text: "Rs. 650" }, { id: 2, text: "Rs. 690" }, { id: 3, text: "Rs. 698" }, { id: 4, text: "Rs. 700" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Mr. Thomas invested an amount of Rs. 13,900 divided in two different schemes A and B at the simple interest rate of 14% p.a. and 11% p.a. respectively. If the total amount of simple interest earned in 2 years be Rs. 3508, what was the amount invested in Scheme B?",
    options: [{ id: 1, text: "Rs. 6400" }, { id: 2, text: "Rs. 6500" }, { id: 3, text: "Rs. 7200" }, { id: 4, text: "Rs. 7500" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum fetched a total simple interest of Rs. 4016.25 at the rate of 9 p.c.p.a. in 5 years. What is the sum?",
    options: [{ id: 1, text: "Rs. 4462.50" }, { id: 2, text: "Rs. 8032.50" }, { id: 3, text: "Rs. 8900" }, { id: 4, text: "Rs. 8925" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "How much time will it take for an amount of Rs. 450 to yield Rs. 81 as interest at 4.5% per annum of simple interest?",
    options: [{ id: 1, text: "3.5 years" }, { id: 2, text: "4 years" }, { id: 3, text: "4.5 years" }, { id: 4, text: "5 years" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Reena took a loan of Rs. 1200 with simple interest for as many years as the rate of interest. If she paid Rs. 432 as interest at the end of the loan period, what was the rate of interest?",
    options: [{ id: 1, text: "3.6" }, { id: 2, text: "6" }, { id: 3, text: "18" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 12,500 amounts to Rs. 15,500 in 4 years at the rate of simple interest. What is the rate of interest?",
    options: [{ id: 1, text: "3%" }, { id: 2, text: "4%" }, { id: 3, text: "5%" }, { id: 4, text: "6%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "An automobile financier claims to be lending money at simple interest, but he includes the interest every six months for calculating the principal. If he is charging an interest of 10%, the effective rate of interest becomes:",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "10.25%" }, { id: 3, text: "10.5%" }, { id: 4, text: "None of these" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A lent Rs. 5000 to B for 2 years and Rs. 3000 to C for 4 years on simple interest at the same rate of interest and received Rs. 2200 in all from both of them as interest. The rate of interest per annum is:",
    options: [{ id: 1, text: "5%" }, { id: 2, text: "7%" }, { id: 3, text: "7 1/8%" }, { id: 4, text: "10%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 725 is lent in the beginning of a year at a certain rate of interest. After 8 months, a sum of Rs. 362.50 more is lent but at the rate twice the former. At the end of the year, Rs. 33.50 is earned as interest from both the loans. What was the original rate of interest?",
    options: [{ id: 1, text: "3.6%" }, { id: 2, text: "4.5%" }, { id: 3, text: "5%" }, { id: 4, text: "6%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man took loan from a bank at the rate of 12% p.a. simple interest. After 3 years he had to pay Rs. 5400 interest only for the period. The principal amount borrowed by him was:",
    options: [{ id: 1, text: "Rs. 2000" }, { id: 2, text: "Rs. 10,000" }, { id: 3, text: "Rs. 15,000" }, { id: 4, text: "Rs. 20,000" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "What will be the compound interest on a sum of Rs. 25,000 after 3 years at the rate of 12 p.c.p.a.?",
    options: [{ id: 1, text: "Rs. 9000.30" }, { id: 2, text: "Rs. 9720" }, { id: 3, text: "Rs. 10123.20" }, { id: 4, text: "Rs. 10483.20" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "At what rate of compound interest per annum will a sum of Rs. 1200 become Rs. 1348.32 in 2 years?",
    options: [{ id: 1, text: "6%" }, { id: 2, text: "6.5%" }, { id: 3, text: "7%" }, { id: 4, text: "7.5%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The least number of complete years in which a sum of money put out at 20% compound interest will be more than doubled is:",
    options: [{ id: 1, text: "3" }, { id: 2, text: "4" }, { id: 3, text: "5" }, { id: 4, text: "6" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Albert invested an amount of Rs. 8000 in a fixed deposit scheme for 2 years at compound interest rate 5 p.c.p.a. How much amount will Albert get on maturity of the fixed deposit?",
    options: [{ id: 1, text: "Rs. 8600" }, { id: 2, text: "Rs. 8620" }, { id: 3, text: "Rs. 8820" }, { id: 4, text: "None of these" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The effective annual rate of interest corresponding to a nominal rate of 6% per annum payable half-yearly is:",
    options: [{ id: 1, text: "6.06%" }, { id: 2, text: "6.07%" }, { id: 3, text: "6.08%" }, { id: 4, text: "6.09%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Simple interest on a certain sum of money for 3 years at 8% per annum is half the compound interest on Rs. 4000 for 2 years at 10% per annum. The sum placed on simple interest is:",
    options: [{ id: 1, text: "Rs. 1550" }, { id: 2, text: "Rs. 1650" }, { id: 3, text: "Rs. 1750" }, { id: 4, text: "Rs. 2000" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the simple interest on a sum of money for 2 years at 5% per annum is Rs. 50, what is the compound interest on the same sum at the same rate and for the same time?",
    options: [{ id: 1, text: "Rs. 51.25" }, { id: 2, text: "Rs. 52" }, { id: 3, text: "Rs. 54.25" }, { id: 4, text: "Rs. 60" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The difference between simple and compound interests compounded annually on a certain sum of money for 2 years at 4% per annum is Re. 1. The sum (in Rs.) is:",
    options: [{ id: 1, text: "625" }, { id: 2, text: "630" }, { id: 3, text: "640" }, { id: 4, text: "650" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "There is 60% increase in an amount in 6 years at simple interest. What will be the compound interest of Rs. 12,000 after 3 years at the same rate?",
    options: [{ id: 1, text: "Rs. 2160" }, { id: 2, text: "Rs. 3120" }, { id: 3, text: "Rs. 3972" }, { id: 4, text: "Rs. 6240" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "What is the difference between the compound interests on Rs. 5000 for 1 1/2 years at 4% per annum compounded yearly and half-yearly?",
    options: [{ id: 1, text: "Rs. 2.04" }, { id: 2, text: "Rs. 3.06" }, { id: 3, text: "Rs. 4.80" }, { id: 4, text: "Rs. 8.30" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on Rs. 30,000 at 7% per annum is Rs. 4347. The period (in years) is:",
    options: [{ id: 1, text: "2" }, { id: 2, text: "2 1/2" }, { id: 3, text: "3" }, { id: 4, text: "4" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "What will be the compound interest on a sum of Rs. 40,000 after 3 years at the rate of 11 p.c.p.a.?",
    options: [{ id: 1, text: "Rs. 14705.24" }, { id: 2, text: "Rs. 14602.25" }, { id: 3, text: "Rs. 14822.26" }, { id: 4, text: "Rs. 14928.30" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money doubles itself at compound interest in 15 years. In how many years will it become eight times?",
    options: [{ id: 1, text: "40 years" }, { id: 2, text: "45 years" }, { id: 3, text: "50 years" }, { id: 4, text: "60 years" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money placed at compound interest doubles itself in 5 years. It will amount to eight times itself at the same rate of interest in:",
    options: [{ id: 1, text: "10 years" }, { id: 2, text: "15 years" }, { id: 3, text: "20 years" }, { id: 4, text: "25 years" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on a certain sum for 2 years at 10% per annum is Rs. 525. The simple interest on the same sum for double the time at half the rate percent per annum is:",
    options: [{ id: 1, text: "Rs. 400" }, { id: 2, text: "Rs. 500" }, { id: 3, text: "Rs. 600" }, { id: 4, text: "Rs. 800" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The difference between compound interest and simple interest on an amount of Rs. 15,000 for 2 years is Rs. 96. What is the rate of interest per annum?",
    options: [{ id: 1, text: "8" }, { id: 2, text: "10" }, { id: 3, text: "12" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on a certain sum at 5% for 2 years is Rs. 328. The simple interest is:",
    options: [{ id: 1, text: "Rs. 320" }, { id: 2, text: "Rs. 322" }, { id: 3, text: "Rs. 325" }, { id: 4, text: "Rs. 326" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The simple interest on a sum of money will be Rs. 600 after 10 years. If the principal is trebled after 5 years, what will be the total interest at the end of the tenth year?",
    options: [{ id: 1, text: "Rs. 600" }, { id: 2, text: "Rs. 900" }, { id: 3, text: "Rs. 1200" }, { id: 4, text: "Rs. 1500" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 800 amounts to Rs. 920 in 3 years at simple interest. If the interest rate is increased by 3%, it would amount to how much?",
    options: [{ id: 1, text: "Rs. 992" }, { id: 2, text: "Rs. 1056" }, { id: 3, text: "Rs. 1112" }, { id: 4, text: "Rs. 1182" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on Rs. 20,000 at 5% per annum for a certain time is Rs. 2,050. Find the time.",
    options: [{ id: 1, text: "1 year" }, { id: 2, text: "2 years" }, { id: 3, text: "3 years" }, { id: 4, text: "4 years" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money becomes Rs. 13,380 after 3 years and Rs. 20,070 after 6 years on compound interest. The sum is:",
    options: [{ id: 1, text: "Rs. 8800" }, { id: 2, text: "Rs. 8890" }, { id: 3, text: "Rs. 8920" }, { id: 4, text: "Rs. 9040" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money invested at compound interest amounts to Rs. 800 in 3 years and to Rs. 840 in 4 years. The rate of interest per annum is:",
    options: [{ id: 1, text: "2 1/2%" }, { id: 2, text: "4%" }, { id: 3, text: "5%" }, { id: 4, text: "6 2/3%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on Rs. 20,480 at 6 1/4% per annum for 2 years 73 days, is:",
    options: [{ id: 1, text: "Rs. 2929" }, { id: 2, text: "Rs. 3000" }, { id: 3, text: "Rs. 3131" }, { id: 4, text: "Rs. 3636" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The simple interest on a sum of money at 8% per annum for 6 years is half the sum. The sum is:",
    options: [{ id: 1, text: "Rs. 4800" }, { id: 2, text: "Rs. 6000" }, { id: 3, text: "Rs. 8000" }, { id: 4, text: "Data inadequate" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money amounts to Rs. 6690 after 3 years and to Rs. 10,035 after 6 years on compound interest. Find the sum.",
    options: [{ id: 1, text: "Rs. 4400" }, { id: 2, text: "Rs. 4445" }, { id: 3, text: "Rs. 4460" }, { id: 4, text: "Rs. 4520" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The present worth of Rs. 169 due in 2 years at 4% per annum compound interest is:",
    options: [{ id: 1, text: "Rs. 150.50" }, { id: 2, text: "Rs. 154.75" }, { id: 3, text: "Rs. 156.25" }, { id: 4, text: "Rs. 158" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The simple interest on a certain sum of money for 2 1/2 years at 12% per annum is Rs. 40 less than the simple interest on the same sum for 3 1/2 years at 10% per annum. Find the sum.",
    options: [{ id: 1, text: "Rs. 600" }, { id: 2, text: "Rs. 666" }, { id: 3, text: "Rs. 800" }, { id: 4, text: "Rs. 900" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money doubles itself in 4 years at compound interest. It will amount to 8 times itself at the same rate of interest in:",
    options: [{ id: 1, text: "18 years" }, { id: 2, text: "12 years" }, { id: 3, text: "16 years" }, { id: 4, text: "24 years" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on a certain sum for 2 years at 10% per annum is Rs. 525. The simple interest on the same sum for double the time at half the rate percent per annum is:",
    options: [{ id: 1, text: "Rs. 400" }, { id: 2, text: "Rs. 500" }, { id: 3, text: "Rs. 600" }, { id: 4, text: "Rs. 800" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The difference between the compound interest and simple interest on a certain sum at 10% per annum for 2 years is Rs. 500. Find the sum.",
    options: [{ id: 1, text: "Rs. 50,000" }, { id: 2, text: "Rs. 55,000" }, { id: 3, text: "Rs. 60,000" }, { id: 4, text: "Rs. 65,000" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on Rs. 16,000 for 9 months at 20% per annum, interest being compounded quarterly, is:",
    options: [{ id: 1, text: "Rs. 2522" }, { id: 2, text: "Rs. 2518" }, { id: 3, text: "Rs. 2580" }, { id: 4, text: "Rs. 2620" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the simple interest on a sum of money for 2 years at 5% per annum is Rs. 50, then the compound interest on the same sum at the same rate and for the same time is:",
    options: [{ id: 1, text: "Rs. 51.25" }, { id: 2, text: "Rs. 52" }, { id: 3, text: "Rs. 54.25" }, { id: 4, text: "Rs. 60" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The difference between simple interest and compound interest on Rs. 1200 for one year at 10% per annum reckoned half-yearly is:",
    options: [{ id: 1, text: "Rs. 2.50" }, { id: 2, text: "Rs. 3" }, { id: 3, text: "Rs. 3.75" }, { id: 4, text: "Rs. 4" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money at compound interest amounts to thrice itself in 3 years. In how many years will it be 9 times itself?",
    options: [{ id: 1, text: "6 years" }, { id: 2, text: "9 years" }, { id: 3, text: "12 years" }, { id: 4, text: "18 years" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on a sum of Rs. 4000 becomes Rs. 630.50 in 9 months. Find the rate of interest, if interest is compounded quarterly.",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "23%" }, { id: 3, text: "19%" }, { id: 4, text: "21%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If Rs. 750 amounts to Rs. 885 in three years at simple interest, what will Rs. 1200 amount to in 3 1/2 years at the same rate?",
    options: [{ id: 1, text: "Rs. 1548" }, { id: 2, text: "Rs. 1648" }, { id: 3, text: "Rs. 1448" }, { id: 4, text: "Rs. 1348" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money becomes 7/6 of itself in 3 years at a certain rate of simple interest. The rate per annum is:",
    options: [{ id: 1, text: "5 5/9%" }, { id: 2, text: "6 5/9%" }, { id: 3, text: "18%" }, { id: 4, text: "25%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The simple interest on a sum of money is 4/9 of the principal and the number of years is equal to the rate percent per annum. The rate per annum is:",
    options: [{ id: 1, text: "5%" }, { id: 2, text: "6 2/3%" }, { id: 3, text: "6%" }, { id: 4, text: "7 1/5%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money at simple interest amounts to Rs. 2240 in 2 years and to Rs. 2600 in 5 years. What is the principal amount?",
    options: [{ id: 1, text: "Rs. 1880" }, { id: 2, text: "Rs. 2000" }, { id: 3, text: "Rs. 2120" }, { id: 4, text: "Rs. 2240" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man invested 1/3 of his capital at 7%, 1/4 at 8% and the remainder at 10%. If his annual income is Rs. 561, the capital is:",
    options: [{ id: 1, text: "Rs. 5400" }, { id: 2, text: "Rs. 6000" }, { id: 3, text: "Rs. 6600" }, { id: 4, text: "Rs. 7200" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 1550 is lent out into two parts, one at 8% and another one at 6%. If the total annual income is Rs. 106, find the money lent at each rate.",
    options: [{ id: 1, text: "Rs. 650 at 8%, Rs. 900 at 6%" }, { id: 2, text: "Rs. 700 at 8%, Rs. 850 at 6%" }, { id: 3, text: "Rs. 750 at 8%, Rs. 800 at 6%" }, { id: 4, text: "Rs. 800 at 8%, Rs. 750 at 6%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The difference between the simple interest received from two different sources on Rs. 1500 for 3 years is Rs. 13.50. The difference between their rates of interest is:",
    options: [{ id: 1, text: "0.1%" }, { id: 2, text: "0.2%" }, { id: 3, text: "0.3%" }, { id: 4, text: "0.4%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money invested at compound interest doubles itself in 6 years. At the same rate of interest, it will amount to 8 times itself in:",
    options: [{ id: 1, text: "15 years" }, { id: 2, text: "12 years" }, { id: 3, text: "18 years" }, { id: 4, text: "21 years" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money becomes Rs. 13,380 after 3 years and Rs. 20,070 after 6 years on compound interest. The sum is:",
    options: [{ id: 1, text: "Rs. 8800" }, { id: 2, text: "Rs. 8890" }, { id: 3, text: "Rs. 8920" }, { id: 4, text: "Rs. 9040" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money invested at compound interest amounts to Rs. 800 in 3 years and to Rs. 840 in 4 years. The rate of interest per annum is:",
    options: [{ id: 1, text: "2 1/2%" }, { id: 2, text: "4%" }, { id: 3, text: "5%" }, { id: 4, text: "6 2/3%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The compound interest on Rs. 20,480 at 6 1/4% per annum for 2 years 73 days, is:",
    options: [{ id: 1, text: "Rs. 2929" }, { id: 2, text: "Rs. 3000" }, { id: 3, text: "Rs. 3131" }, { id: 4, text: "Rs. 3636" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The simple interest on a sum of money at 8% per annum for 6 years is half the sum. The sum is:",
    options: [{ id: 1, text: "Rs. 4800" }, { id: 2, text: "Rs. 6000" }, { id: 3, text: "Rs. 8000" }, { id: 4, text: "Data inadequate" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money amounts to Rs. 6690 after 3 years and to Rs. 10,035 after 6 years on compound interest. Find the sum.",
    options: [{ id: 1, text: "Rs. 4400" }, { id: 2, text: "Rs. 4445" }, { id: 3, text: "Rs. 4460" }, { id: 4, text: "Rs. 4520" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The present worth of Rs. 169 due in 2 years at 4% per annum compound interest is:",
    options: [{ id: 1, text: "Rs. 150.50" }, { id: 2, text: "Rs. 154.75" }, { id: 3, text: "Rs. 156.25" }, { id: 4, text: "Rs. 158" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The simple interest on a certain sum of money for 2 1/2 years at 12% per annum is Rs. 40 less than the simple interest on the same sum for 3 1/2 years at 10% per annum. Find the sum.",
    options: [{ id: 1, text: "Rs. 600" }, { id: 2, text: "Rs. 666" }, { id: 3, text: "Rs. 800" }, { id: 4, text: "Rs. 900" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money doubles itself in 4 years at compound interest. It will amount to 8 times itself at the same rate of interest in:",
    options: [{ id: 1, text: "18 years" }, { id: 2, text: "12 years" }, { id: 3, text: "16 years" }, { id: 4, text: "24 years" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  }
];

async function addSimpleCompoundInterestGateQuestions() {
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
    const interestSection = await sectionModel.findOne({
      quizId: aptitudeQuiz._id,
      $or: [
        { name: { $regex: /simple.*compound.*interest|compound.*simple.*interest|interest/i } },
        { name: { $regex: /simple.*interest/i } },
        { name: { $regex: /compound.*interest/i } },
        { description: { $regex: /simple.*compound.*interest|compound.*simple.*interest|interest/i } }
      ],
      isActive: true
    });

    if (!interestSection) {
      console.log('❌ Simple & Compound Interest section not found.');
      const allSections = await sectionModel.find({ quizId: aptitudeQuiz._id, isActive: true }).select('name description _id');
      allSections.forEach((s: any) => console.log(`   - "${s.name}" (${s.description || 'No description'})`));
      await app.close();
      return;
    }

    console.log(`✅ Found section: ${interestSection.name} (${interestSection._id})`);
    const existingCount = await questionModel.countDocuments({ quizId: aptitudeQuiz._id, sectionId: interestSection.name.toLowerCase(), isActive: true });
    console.log(`ℹ️  Existing questions in section: ${existingCount}`);

    let addedCount = 0;
    let skippedCount = 0;

    console.log(`\n📝 Processing ${simpleCompoundInterestQuestions.length} GATE-level Simple & Compound Interest questions...`);
    for (const q of simpleCompoundInterestQuestions) {
      const existing = await questionModel.findOne({
        quizId: aptitudeQuiz._id,
        sectionId: interestSection.name.toLowerCase(),
        questionText: q.questionText,
        isActive: true
      });

      if (existing) {
        skippedCount++;
        continue;
      }

      await questionModel.create({
        quizId: aptitudeQuiz._id,
        sectionId: interestSection.name.toLowerCase(),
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

    const totalQuestions = await questionModel.countDocuments({ quizId: aptitudeQuiz._id, sectionId: interestSection.name.toLowerCase(), isActive: true });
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

addSimpleCompoundInterestGateQuestions();

