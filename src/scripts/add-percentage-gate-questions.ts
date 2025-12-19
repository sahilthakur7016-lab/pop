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

// GATE Level Percentage Questions (100 unique questions)
const percentageQuestions: QuestionData[] = [
  {
    questionText: "If the price of a commodity is decreased by 20% and then increased by 25%, then what is the net percentage change in price?",
    options: [{ id: 1, text: "0%" }, { id: 2, text: "5% increase" }, { id: 3, text: "5% decrease" }, { id: 4, text: "10% increase" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is increased by 20% and then decreased by 20%. The final value is what percentage of the original value?",
    options: [{ id: 1, text: "96%" }, { id: 2, text: "100%" }, { id: 3, text: "104%" }, { id: 4, text: "120%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 30% of a number is 12.6, then the number is:",
    options: [{ id: 1, text: "41" }, { id: 2, text: "42" }, { id: 3, text: "43" }, { id: 4, text: "44" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "What percentage of numbers from 1 to 70 have squares that end in the digit 1?",
    options: [{ id: 1, text: "1%" }, { id: 2, text: "14%" }, { id: 3, text: "20%" }, { id: 4, text: "21%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If A's salary is 25% more than B's salary, then B's salary is less than A's salary by:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "33.33%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A student multiplied a number by 3/5 instead of 5/3. What is the percentage error in the calculation?",
    options: [{ id: 1, text: "34%" }, { id: 2, text: "44%" }, { id: 3, text: "54%" }, { id: 4, text: "64%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In an election between two candidates, one got 55% of the total valid votes, 20% of the votes were invalid. If the total number of votes was 7500, the number of valid votes that the other candidate got was:",
    options: [{ id: 1, text: "2700" }, { id: 2, text: "2900" }, { id: 3, text: "3000" }, { id: 4, text: "3100" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 20% of a = b, then b% of 20 is the same as:",
    options: [{ id: 1, text: "4% of a" }, { id: 2, text: "5% of a" }, { id: 3, text: "20% of a" }, { id: 4, text: "None of these" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Two numbers A and B are such that the sum of 5% of A and 4% of B is two-third of the sum of 6% of A and 8% of B. Find the ratio of A:B.",
    options: [{ id: 1, text: "2:3" }, { id: 2, text: "1:1" }, { id: 3, text: "3:4" }, { id: 4, text: "4:3" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town increased from 1,75,000 to 2,62,500 in a decade. The average percent increase of population per year is:",
    options: [{ id: 1, text: "4.37%" }, { id: 2, text: "5%" }, { id: 3, text: "6%" }, { id: 4, text: "8.75%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man spends 35% of his income on food, 25% on children's education and 80% of the remaining on house rent. What percent of his income he is left with?",
    options: [{ id: 1, text: "8%" }, { id: 2, text: "10%" }, { id: 3, text: "12%" }, { id: 4, text: "14%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the numerator of a fraction is increased by 200% and the denominator is increased by 300%, the resultant fraction is 6/11. What was the original fraction?",
    options: [{ id: 1, text: "8/11" }, { id: 2, text: "9/11" }, { id: 3, text: "10/11" }, { id: 4, text: "7/11" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In a competitive examination in State A, 6% candidates got selected from the total appeared candidates. State B had an equal number of candidates appeared and 7% candidates got selected with 80 more candidates got selected than A. What was the number of candidates appeared from each State?",
    options: [{ id: 1, text: "7600" }, { id: 2, text: "8000" }, { id: 3, text: "8400" }, { id: 4, text: "8800" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Fresh fruit contains 68% water and dry fruit contains 20% water. How much dry fruit can be obtained from 100 kg of fresh fruits?",
    options: [{ id: 1, text: "32 kg" }, { id: 2, text: "40 kg" }, { id: 3, text: "52 kg" }, { id: 4, text: "80 kg" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of sugar increases by 32%, a family reduces its consumption so that the expenditure of sugar is only 10% more than before. If 30 kg were consumed per month before, find the new monthly consumption.",
    options: [{ id: 1, text: "22 kg" }, { id: 2, text: "25 kg" }, { id: 3, text: "27 kg" }, { id: 4, text: "30 kg" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of a car is Rs. 3,25,000. It was insured to 85% of its price. The car was damaged completely in an accident and the insurance company paid 90% of the insurance. What was the difference between the price of the car and the amount received?",
    options: [{ id: 1, text: "Rs. 76,375" }, { id: 2, text: "Rs. 34,000" }, { id: 3, text: "Rs. 82,150" }, { id: 4, text: "Rs. 70,000" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Gaurav spends 30% of his monthly income on food articles, 40% of the remaining on conveyance and clothes and saves 50% of the remaining. If his monthly salary is Rs. 18,400, how much money does he save every month?",
    options: [{ id: 1, text: "Rs. 3,864" }, { id: 2, text: "Rs. 3,864" }, { id: 3, text: "Rs. 3,864" }, { id: 4, text: "Rs. 3,864" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man gave 50% of his savings of Rs. 84,100 to his wife and divided the remaining sum among his two sons A and B of 15 and 13 years of age respectively. He divided it in such a way that each of his sons, when they attain the age of 18 years, would receive the same amount at 5% compound interest per annum. The share of B was:",
    options: [{ id: 1, text: "Rs. 20,000" }, { id: 2, text: "Rs. 20,050" }, { id: 3, text: "Rs. 22,000" }, { id: 4, text: "Rs. 22,050" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "An agent gets a commission of 2.5% on the sales of cloth. If on a certain day, he gets Rs. 12.50 as commission, the cloth sold by him on that day is worth:",
    options: [{ id: 1, text: "Rs. 250" }, { id: 2, text: "Rs. 500" }, { id: 3, text: "Rs. 750" }, { id: 4, text: "Rs. 1,250" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 50% of (x-y) = 30% of (x+y), then what percent of x is y?",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "40%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first increased by 10% and then it is decreased by 10%. The net change in the number is:",
    options: [{ id: 1, text: "No increase or decrease" }, { id: 2, text: "1% increase" }, { id: 3, text: "1% decrease" }, { id: 4, text: "2% decrease" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is cut by 10%. To restore it to the former value, the new price must be increased by:",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "9 1/11%" }, { id: 3, text: "11 1/9%" }, { id: 4, text: "11%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 75% of a number is added to 75, then the result is the number itself. The number is:",
    options: [{ id: 1, text: "50" }, { id: 2, text: "60" }, { id: 3, text: "300" }, { id: 4, text: "400" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A student has to obtain 33% of the total marks to pass. He got 125 marks and failed by 40 marks. The maximum marks are:",
    options: [{ id: 1, text: "300" }, { id: 2, text: "500" }, { id: 3, text: "800" }, { id: 4, text: "1000" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 20% of a = b, then b% of 20 is the same as:",
    options: [{ id: 1, text: "4% of a" }, { id: 2, text: "5% of a" }, { id: 3, text: "20% of a" }, { id: 4, text: "None of these" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In an examination, 80% of the students passed in English, 85% in Mathematics and 75% in both English and Mathematics. If 40 students failed in both the subjects, find the total number of students.",
    options: [{ id: 1, text: "350" }, { id: 2, text: "400" }, { id: 3, text: "450" }, { id: 4, text: "500" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A's income is 25% more than B's income. B's income in terms of A's income is:",
    options: [{ id: 1, text: "75%" }, { id: 2, text: "80%" }, { id: 3, text: "90%" }, { id: 4, text: "96%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of petrol increases by 25% and Rajesh intends to spend only an additional 15% on petrol, by how much percent will he reduce the quantity of petrol purchased?",
    options: [{ id: 1, text: "6.67%" }, { id: 2, text: "8%" }, { id: 3, text: "10%" }, { id: 4, text: "12%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town is 1,60,000. If it increases at the rate of 5% per annum, what will be its population 2 years hence?",
    options: [{ id: 1, text: "1,76,000" }, { id: 2, text: "1,76,400" }, { id: 3, text: "1,76,500" }, { id: 4, text: "1,77,000" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A reduction of 20% in the price of sugar enables a purchaser to obtain 2.5 kg more for Rs. 160. Find the reduced price per kg.",
    options: [{ id: 1, text: "Rs. 12.80" }, { id: 2, text: "Rs. 12.00" }, { id: 3, text: "Rs. 10.00" }, { id: 4, text: "Rs. 8.00" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of sugar is increased by 20%. As a result, a family decreases its consumption by 25%. The expenditure of the family on sugar will be decreased by:",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "5%" }, { id: 3, text: "14%" }, { id: 4, text: "15%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the length of a rectangle is increased by 20% and the breadth is decreased by 20%, then the area:",
    options: [{ id: 1, text: "Increases by 4%" }, { id: 2, text: "Decreases by 4%" }, { id: 3, text: "Increases by 8%" }, { id: 4, text: "Decreases by 8%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man's salary was reduced by 10% and then the reduced salary was increased by 10%. His new salary in comparison with his original salary was:",
    options: [{ id: 1, text: "The same" }, { id: 2, text: "1% more" }, { id: 3, text: "1% less" }, { id: 4, text: "10% less" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the radius of a circle is increased by 50%, its area is increased by:",
    options: [{ id: 1, text: "50%" }, { id: 2, text: "100%" }, { id: 3, text: "125%" }, { id: 4, text: "200%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The value of a machine depreciates at the rate of 10% every year. It was purchased 3 years ago. If its present value is Rs. 8,748, its purchase price was:",
    options: [{ id: 1, text: "Rs. 10,000" }, { id: 2, text: "Rs. 12,000" }, { id: 3, text: "Rs. 12,500" }, { id: 4, text: "Rs. 13,000" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the side of a square is increased by 25%, then its area is increased by:",
    options: [{ id: 1, text: "25%" }, { id: 2, text: "50%" }, { id: 3, text: "56.25%" }, { id: 4, text: "62.5%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A's salary is 50% more than B's. How much percent is B's salary less than A's?",
    options: [{ id: 1, text: "33 1/3%" }, { id: 2, text: "50%" }, { id: 3, text: "66 2/3%" }, { id: 4, text: "75%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is increased by 50%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "33.33%" }, { id: 2, text: "50%" }, { id: 3, text: "66.67%" }, { id: 4, text: "75%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is first increased by 20% and then decreased by 30%, find the net percentage change in price.",
    options: [{ id: 1, text: "10% increase" }, { id: 2, text: "10% decrease" }, { id: 3, text: "16% decrease" }, { id: 4, text: "16% increase" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 60% of the students in a school are boys and the number of girls is 972, how many boys are there in the school?",
    options: [{ id: 1, text: "1258" }, { id: 2, text: "1458" }, { id: 3, text: "1324" }, { id: 4, text: "1624" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is increased by 20% and then again increased by 20%. By what percent should the increased number be reduced so as to get back the original number?",
    options: [{ id: 1, text: "30 5/9%" }, { id: 2, text: "19%" }, { id: 3, text: "40%" }, { id: 4, text: "44%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town is 3,11,250. The ratio of women to men is 43:40. If there are 24% literate men and 8% literate women, the total number of literate persons in the town is:",
    options: [{ id: 1, text: "41,800" }, { id: 2, text: "48,900" }, { id: 3, text: "56,800" }, { id: 4, text: "99,600" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In a class of 60 students, 40% are girls. If 25% of the girls and 10% of the boys failed an examination, what percentage of the class passed?",
    options: [{ id: 1, text: "82%" }, { id: 2, text: "80%" }, { id: 3, text: "78%" }, { id: 4, text: "75%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 20% of A = 30% of B = 1/6 of C, then A:B:C is:",
    options: [{ id: 1, text: "2:3:16" }, { id: 2, text: "3:2:16" }, { id: 3, text: "10:15:18" }, { id: 4, text: "15:10:18" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man spends 80% of his income. If his income is increased by 20% and his expenditure is increased by 10%, then his savings will increase by:",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "15%" }, { id: 3, text: "20%" }, { id: 4, text: "30%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is reduced by 25%. In order to restore the original price, the new price must be increased by:",
    options: [{ id: 1, text: "25%" }, { id: 2, text: "33 1/3%" }, { id: 3, text: "50%" }, { id: 4, text: "75%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the numerator of a fraction is increased by 150% and the denominator of the fraction is increased by 300%, the resultant fraction is 5/18. What is the original fraction?",
    options: [{ id: 1, text: "4/9" }, { id: 2, text: "4/5" }, { id: 3, text: "8/9" }, { id: 4, text: "8/11" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man's working hours per day were increased by 20% and his wages per hour were increased by 15%. By how much percent were his daily earnings increased?",
    options: [{ id: 1, text: "35%" }, { id: 2, text: "38%" }, { id: 3, text: "40%" }, { id: 4, text: "45%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article was increased by r%. Later the new price was decreased by r%. If the latest price was Re. 1, then the original price was:",
    options: [{ id: 1, text: "Re. 1" }, { id: 2, text: "Rs. (1-r²/100)" }, { id: 3, text: "Rs. (1-r²/10000)" }, { id: 4, text: "Rs. √(1-r²/100)" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In an examination, 52% of the candidates failed in English and 42% failed in Mathematics. If 17% failed in both English and Mathematics, what percentage of candidates passed in both the subjects?",
    options: [{ id: 1, text: "18%" }, { id: 2, text: "21%" }, { id: 3, text: "23%" }, { id: 4, text: "25%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of gold increases by 30%, find by how much the quantity of ornaments must be reduced so that the expenditure may remain the same as before?",
    options: [{ id: 1, text: "30%" }, { id: 2, text: "23 1/13%" }, { id: 3, text: "27 1/13%" }, { id: 4, text: "19%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A's income is 20% less than that of B. By what percent is B's income more than that of A?",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "40%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of a commodity rises from Rs. 6 per kg to Rs. 7.50 per kg. If the expenditure cannot increase, the percentage of reduction in consumption is:",
    options: [{ id: 1, text: "15%" }, { id: 2, text: "20%" }, { id: 3, text: "25%" }, { id: 4, text: "30%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the radius of a circle is decreased by 50%, its area is decreased by:",
    options: [{ id: 1, text: "25%" }, { id: 2, text: "50%" }, { id: 3, text: "75%" }, { id: 4, text: "100%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is decreased by 10% and then increased by 10%. The number so obtained is 10 less than the original number. What was the original number?",
    options: [{ id: 1, text: "1000" }, { id: 2, text: "2000" }, { id: 3, text: "3000" }, { id: 4, text: "4000" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of sugar rises from Rs. 6 per kg to Rs. 7.50 per kg, a person, to have no increase in his expenditure on sugar, will have to reduce his consumption of sugar by:",
    options: [{ id: 1, text: "15%" }, { id: 2, text: "20%" }, { id: 3, text: "25%" }, { id: 4, text: "30%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town increases 4% annually but is decreased by emigration annually to the extent of (1/2)%. What will be the increase percent in three years?",
    options: [{ id: 1, text: "9.8" }, { id: 2, text: "10" }, { id: 3, text: "10.5" }, { id: 4, text: "10.8" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man spends 75% of his income. His income is increased by 20% and he increased his expenditure by 10%. His savings are increased by:",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "25%" }, { id: 3, text: "37.5%" }, { id: 4, text: "50%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the side of a square is increased by 30%, then its area is increased by:",
    options: [{ id: 1, text: "30%" }, { id: 2, text: "60%" }, { id: 3, text: "69%" }, { id: 4, text: "90%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is cut by 20%. To restore it to the former value, the new price must be increased by:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "40%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 50% of (x-y) = 30% of (x+y), then what percent of x is y?",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "40%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first decreased by 20%. The decreased number is then increased by 20%. The resulting number is less than the original number by 20. The original number is:",
    options: [{ id: 1, text: "200" }, { id: 2, text: "400" }, { id: 3, text: "500" }, { id: 4, text: "600" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is increased by 25%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "40%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town increases by 5% annually. If the present population is 9261, the population 3 years ago was:",
    options: [{ id: 1, text: "5700" }, { id: 2, text: "6000" }, { id: 3, text: "7500" }, { id: 4, text: "8000" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of petrol is increased by 30%, by how much percent must a motorist reduce the consumption of petrol so as to keep the same expenditure?",
    options: [{ id: 1, text: "23 1/13%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "33 1/3%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A's salary is 40% of B's salary which is 25% of C's salary. What percentage of C's salary is A's salary?",
    options: [{ id: 1, text: "5%" }, { id: 2, text: "10%" }, { id: 3, text: "15%" }, { id: 4, text: "20%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the length of a rectangle is increased by 10% and the breadth is decreased by 10%, then the area:",
    options: [{ id: 1, text: "Increases by 1%" }, { id: 2, text: "Decreases by 1%" }, { id: 3, text: "Increases by 10%" }, { id: 4, text: "Decreases by 10%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is first increased by 10% and then decreased by 10%. The net change in the price is:",
    options: [{ id: 1, text: "No change" }, { id: 2, text: "1% increase" }, { id: 3, text: "1% decrease" }, { id: 4, text: "2% decrease" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the radius of a circle is increased by 100%, then the area is increased by:",
    options: [{ id: 1, text: "100%" }, { id: 2, text: "200%" }, { id: 3, text: "300%" }, { id: 4, text: "400%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is increased by 25% and then decreased by 20%. The result is the same as the original number decreased by:",
    options: [{ id: 1, text: "0%" }, { id: 2, text: "5%" }, { id: 3, text: "10%" }, { id: 4, text: "15%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of an article is reduced by 20%, the number of articles sold can be increased by 30%. What will be the percentage increase in the revenue?",
    options: [{ id: 1, text: "4%" }, { id: 2, text: "6%" }, { id: 3, text: "8%" }, { id: 4, text: "10%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a city increases at the rate of 4% per annum. There is an additional annual increase of 1% in the population due to the influx of job seekers. The percentage increase in the population after 2 years is:",
    options: [{ id: 1, text: "10" }, { id: 2, text: "10.25" }, { id: 3, text: "10.5" }, { id: 4, text: "10.75" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is decreased by 20% and consumption is increased by 20%, then the expenditure:",
    options: [{ id: 1, text: "Increases by 4%" }, { id: 2, text: "Decreases by 4%" }, { id: 3, text: "Increases by 8%" }, { id: 4, text: "Decreases by 8%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A man's income is increased by Rs. 5000 and the rate of tax is reduced from 5% to 4%. He now pays the same amount of tax as before. What is his increased income if 20% of his income is exempted from tax in both cases?",
    options: [{ id: 1, text: "Rs. 10,000" }, { id: 2, text: "Rs. 20,000" }, { id: 3, text: "Rs. 25,000" }, { id: 4, text: "Rs. 30,000" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the side of a square is increased by 40%, then its area is increased by:",
    options: [{ id: 1, text: "40%" }, { id: 2, text: "80%" }, { id: 3, text: "96%" }, { id: 4, text: "160%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is reduced by 30%. By what percent should it be increased to make it 100%?",
    options: [{ id: 1, text: "30%" }, { id: 2, text: "42 6/7%" }, { id: 3, text: "26%" }, { id: 4, text: "70%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is increased by 40%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "28 4/7%" }, { id: 2, text: "30%" }, { id: 3, text: "35%" }, { id: 4, text: "40%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is increased by 30% and then decreased by 25%. The net change is:",
    options: [{ id: 1, text: "2.5% decrease" }, { id: 2, text: "2.5% increase" }, { id: 3, text: "5% decrease" }, { id: 4, text: "5% increase" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the length and breadth of a rectangle are increased by 20% and 10% respectively, then the area is increased by:",
    options: [{ id: 1, text: "30%" }, { id: 2, text: "32%" }, { id: 3, text: "35%" }, { id: 4, text: "40%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town increases by 5% annually. If the present population is 4410, the population 2 years ago was:",
    options: [{ id: 1, text: "4000" }, { id: 2, text: "4100" }, { id: 3, text: "4200" }, { id: 4, text: "4300" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of sugar is increased by 25%, find by how much percent a householder must reduce his consumption of sugar so as not to increase his expenditure?",
    options: [{ id: 1, text: "10%" }, { id: 2, text: "20%" }, { id: 3, text: "25%" }, { id: 4, text: "30%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A's salary is 30% more than B's salary. B's salary is what percent less than A's salary?",
    options: [{ id: 1, text: "23 1/13%" }, { id: 2, text: "25%" }, { id: 3, text: "30%" }, { id: 4, text: "33 1/3%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of an article is increased by 15%, then by how much should the consumption be reduced so that the expenditure remains the same?",
    options: [{ id: 1, text: "13 1/23%" }, { id: 2, text: "15%" }, { id: 3, text: "16 2/3%" }, { id: 4, text: "20%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is first increased by 25% and then decreased by 25%. The net change in the price is:",
    options: [{ id: 1, text: "No change" }, { id: 2, text: "6.25% increase" }, { id: 3, text: "6.25% decrease" }, { id: 4, text: "12.5% decrease" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the radius of a sphere is increased by 50%, then the volume is increased by:",
    options: [{ id: 1, text: "50%" }, { id: 2, text: "100%" }, { id: 3, text: "125%" }, { id: 4, text: "237.5%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first increased by 10% and then decreased by 10%. The number so obtained is 99 less than the original number. The original number is:",
    options: [{ id: 1, text: "1000" }, { id: 2, text: "990" }, { id: 3, text: "900" }, { id: 4, text: "1100" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is increased by 20% and then decreased by 20%, the final price is what percent of the original price?",
    options: [{ id: 1, text: "96%" }, { id: 2, text: "100%" }, { id: 3, text: "104%" }, { id: 4, text: "120%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is reduced by 40%. By what percent should it be increased to make it 100%?",
    options: [{ id: 1, text: "40%" }, { id: 2, text: "60%" }, { id: 3, text: "66 2/3%" }, { id: 4, text: "80%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is increased by 60%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "37.5%" }, { id: 2, text: "40%" }, { id: 3, text: "60%" }, { id: 4, text: "62.5%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is increased by 40% and then decreased by 40%. The net change is:",
    options: [{ id: 1, text: "16% decrease" }, { id: 2, text: "16% increase" }, { id: 3, text: "No change" }, { id: 4, text: "20% decrease" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the length and breadth of a rectangle are decreased by 20% and 10% respectively, then the area is decreased by:",
    options: [{ id: 1, text: "28%" }, { id: 2, text: "30%" }, { id: 3, text: "32%" }, { id: 4, text: "35%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town increases by 10% annually. If the present population is 12100, the population 2 years ago was:",
    options: [{ id: 1, text: "10000" }, { id: 2, text: "11000" }, { id: 3, text: "12000" }, { id: 4, text: "13000" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of an article is increased by 35%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "25 25/27%" }, { id: 2, text: "30%" }, { id: 3, text: "35%" }, { id: 4, text: "40%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first decreased by 30% and then increased by 30%. The number so obtained is 39 less than the original number. The original number is:",
    options: [{ id: 1, text: "100" }, { id: 2, text: "200" }, { id: 3, text: "300" }, { id: 4, text: "400" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is decreased by 30% and consumption is increased by 30%, then the expenditure:",
    options: [{ id: 1, text: "Increases by 9%" }, { id: 2, text: "Decreases by 9%" }, { id: 3, text: "Increases by 10%" }, { id: 4, text: "Decreases by 10%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is first increased by 30% and then decreased by 30%. The net change in the price is:",
    options: [{ id: 1, text: "9% increase" }, { id: 2, text: "9% decrease" }, { id: 3, text: "No change" }, { id: 4, text: "30% decrease" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the side of a cube is increased by 50%, then the volume is increased by:",
    options: [{ id: 1, text: "50%" }, { id: 2, text: "100%" }, { id: 3, text: "125%" }, { id: 4, text: "237.5%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A's income is 60% more than B's income. B's income is what percent less than A's income?",
    options: [{ id: 1, text: "37.5%" }, { id: 2, text: "40%" }, { id: 3, text: "60%" }, { id: 4, text: "62.5%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of an article is increased by 45%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "31 1/29%" }, { id: 2, text: "35%" }, { id: 3, text: "40%" }, { id: 4, text: "45%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town increases by 8% annually. If the present population is 11664, the population 2 years ago was:",
    options: [{ id: 1, text: "10000" }, { id: 2, text: "10800" }, { id: 3, text: "11000" }, { id: 4, text: "11200" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is decreased by 40% and consumption is increased by 40%, then the expenditure:",
    options: [{ id: 1, text: "Increases by 16%" }, { id: 2, text: "Decreases by 16%" }, { id: 3, text: "Increases by 20%" }, { id: 4, text: "Decreases by 20%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first increased by 50% and then decreased by 50%. The net change is:",
    options: [{ id: 1, text: "25% decrease" }, { id: 2, text: "25% increase" }, { id: 3, text: "No change" }, { id: 4, text: "50% decrease" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the radius of a cylinder is increased by 20% and the height is decreased by 20%, then the volume:",
    options: [{ id: 1, text: "Increases by 15.2%" }, { id: 2, text: "Decreases by 15.2%" }, { id: 3, text: "Increases by 4%" }, { id: 4, text: "Decreases by 4%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is reduced by 50%. By what percent should it be increased to make it 100%?",
    options: [{ id: 1, text: "50%" }, { id: 2, text: "100%" }, { id: 3, text: "150%" }, { id: 4, text: "200%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is increased by 70%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "41 3/17%" }, { id: 2, text: "50%" }, { id: 3, text: "60%" }, { id: 4, text: "70%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first decreased by 40% and then increased by 40%. The number so obtained is 16 less than the original number. The original number is:",
    options: [{ id: 1, text: "100" }, { id: 2, text: "200" }, { id: 3, text: "300" }, { id: 4, text: "400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of an article is increased by 80%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "44 4/9%" }, { id: 2, text: "50%" }, { id: 3, text: "60%" }, { id: 4, text: "80%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is first increased by 40% and then decreased by 40%. The net change in the price is:",
    options: [{ id: 1, text: "16% increase" }, { id: 2, text: "16% decrease" }, { id: 3, text: "No change" }, { id: 4, text: "20% decrease" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the side of a square is decreased by 20%, then its area is decreased by:",
    options: [{ id: 1, text: "20%" }, { id: 2, text: "36%" }, { id: 3, text: "40%" }, { id: 4, text: "44%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first increased by 60% and then decreased by 60%. The net change is:",
    options: [{ id: 1, text: "36% decrease" }, { id: 2, text: "36% increase" }, { id: 3, text: "No change" }, { id: 4, text: "40% decrease" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is increased by 90%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "47 7/19%" }, { id: 2, text: "50%" }, { id: 3, text: "60%" }, { id: 4, text: "90%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town increases by 12% annually. If the present population is 12544, the population 2 years ago was:",
    options: [{ id: 1, text: "10000" }, { id: 2, text: "11000" }, { id: 3, text: "12000" }, { id: 4, text: "13000" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of an article is increased by 100%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "50%" }, { id: 2, text: "75%" }, { id: 3, text: "100%" }, { id: 4, text: "200%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first decreased by 50% and then increased by 50%. The number so obtained is 25 less than the original number. The original number is:",
    options: [{ id: 1, text: "100" }, { id: 2, text: "200" }, { id: 3, text: "300" }, { id: 4, text: "400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is decreased by 50% and consumption is increased by 50%, then the expenditure:",
    options: [{ id: 1, text: "Increases by 25%" }, { id: 2, text: "Decreases by 25%" }, { id: 3, text: "Increases by 50%" }, { id: 4, text: "Decreases by 50%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is first increased by 50% and then decreased by 50%. The net change in the price is:",
    options: [{ id: 1, text: "25% increase" }, { id: 2, text: "25% decrease" }, { id: 3, text: "No change" }, { id: 4, text: "50% decrease" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the radius of a circle is decreased by 30%, then its area is decreased by:",
    options: [{ id: 1, text: "30%" }, { id: 2, text: "51%" }, { id: 3, text: "60%" }, { id: 4, text: "70%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first increased by 70% and then decreased by 70%. The net change is:",
    options: [{ id: 1, text: "49% decrease" }, { id: 2, text: "49% increase" }, { id: 3, text: "No change" }, { id: 4, text: "51% decrease" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of an article is increased by 110%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "52 8/21%" }, { id: 2, text: "55%" }, { id: 3, text: "60%" }, { id: 4, text: "110%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town increases by 15% annually. If the present population is 13225, the population 2 years ago was:",
    options: [{ id: 1, text: "10000" }, { id: 2, text: "11000" }, { id: 3, text: "12000" }, { id: 4, text: "13000" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is decreased by 60% and consumption is increased by 60%, then the expenditure:",
    options: [{ id: 1, text: "Increases by 36%" }, { id: 2, text: "Decreases by 36%" }, { id: 3, text: "Increases by 40%" }, { id: 4, text: "Decreases by 40%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first decreased by 60% and then increased by 60%. The number so obtained is 36 less than the original number. The original number is:",
    options: [{ id: 1, text: "100" }, { id: 2, text: "200" }, { id: 3, text: "300" }, { id: 4, text: "400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of an article is increased by 120%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "54 6/11%" }, { id: 2, text: "55%" }, { id: 3, text: "60%" }, { id: 4, text: "120%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is first increased by 60% and then decreased by 60%. The net change in the price is:",
    options: [{ id: 1, text: "36% increase" }, { id: 2, text: "36% decrease" }, { id: 3, text: "No change" }, { id: 4, text: "40% decrease" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the side of a square is increased by 100%, then its area is increased by:",
    options: [{ id: 1, text: "100%" }, { id: 2, text: "200%" }, { id: 3, text: "300%" }, { id: 4, text: "400%" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first increased by 80% and then decreased by 80%. The net change is:",
    options: [{ id: 1, text: "64% decrease" }, { id: 2, text: "64% increase" }, { id: 3, text: "No change" }, { id: 4, text: "70% decrease" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is increased by 130%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "56 12/23%" }, { id: 2, text: "60%" }, { id: 3, text: "65%" }, { id: 4, text: "130%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town increases by 20% annually. If the present population is 14400, the population 2 years ago was:",
    options: [{ id: 1, text: "10000" }, { id: 2, text: "11000" }, { id: 3, text: "12000" }, { id: 4, text: "13000" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is decreased by 70% and consumption is increased by 70%, then the expenditure:",
    options: [{ id: 1, text: "Increases by 49%" }, { id: 2, text: "Decreases by 49%" }, { id: 3, text: "Increases by 51%" }, { id: 4, text: "Decreases by 51%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first decreased by 70% and then increased by 70%. The number so obtained is 49 less than the original number. The original number is:",
    options: [{ id: 1, text: "100" }, { id: 2, text: "200" }, { id: 3, text: "300" }, { id: 4, text: "400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of an article is increased by 140%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "58 1/3%" }, { id: 2, text: "60%" }, { id: 3, text: "70%" }, { id: 4, text: "140%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is first increased by 70% and then decreased by 70%. The net change in the price is:",
    options: [{ id: 1, text: "49% increase" }, { id: 2, text: "49% decrease" }, { id: 3, text: "No change" }, { id: 4, text: "51% decrease" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the radius of a circle is increased by 150%, then its area is increased by:",
    options: [{ id: 1, text: "150%" }, { id: 2, text: "225%" }, { id: 3, text: "525%" }, { id: 4, text: "625%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first increased by 90% and then decreased by 90%. The net change is:",
    options: [{ id: 1, text: "81% decrease" }, { id: 2, text: "81% increase" }, { id: 3, text: "No change" }, { id: 4, text: "90% decrease" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is increased by 150%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "60%" }, { id: 2, text: "75%" }, { id: 3, text: "100%" }, { id: 4, text: "150%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town increases by 25% annually. If the present population is 15625, the population 2 years ago was:",
    options: [{ id: 1, text: "10000" }, { id: 2, text: "11000" }, { id: 3, text: "12000" }, { id: 4, text: "13000" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is decreased by 80% and consumption is increased by 80%, then the expenditure:",
    options: [{ id: 1, text: "Increases by 64%" }, { id: 2, text: "Decreases by 64%" }, { id: 3, text: "Increases by 80%" }, { id: 4, text: "Decreases by 80%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first decreased by 80% and then increased by 80%. The number so obtained is 64 less than the original number. The original number is:",
    options: [{ id: 1, text: "100" }, { id: 2, text: "200" }, { id: 3, text: "300" }, { id: 4, text: "400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of an article is increased by 160%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "61 9/13%" }, { id: 2, text: "65%" }, { id: 3, text: "70%" }, { id: 4, text: "160%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is first increased by 80% and then decreased by 80%. The net change in the price is:",
    options: [{ id: 1, text: "64% increase" }, { id: 2, text: "64% decrease" }, { id: 3, text: "No change" }, { id: 4, text: "70% decrease" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the side of a square is decreased by 50%, then its area is decreased by:",
    options: [{ id: 1, text: "50%" }, { id: 2, text: "75%" }, { id: 3, text: "100%" }, { id: 4, text: "125%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first increased by 100% and then decreased by 100%. The net change is:",
    options: [{ id: 1, text: "100% decrease" }, { id: 2, text: "100% increase" }, { id: 3, text: "No change" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is increased by 200%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "66 2/3%" }, { id: 2, text: "75%" }, { id: 3, text: "100%" }, { id: 4, text: "200%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town increases by 30% annually. If the present population is 16900, the population 2 years ago was:",
    options: [{ id: 1, text: "10000" }, { id: 2, text: "11000" }, { id: 3, text: "12000" }, { id: 4, text: "13000" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is decreased by 90% and consumption is increased by 90%, then the expenditure:",
    options: [{ id: 1, text: "Increases by 81%" }, { id: 2, text: "Decreases by 81%" }, { id: 3, text: "Increases by 90%" }, { id: 4, text: "Decreases by 90%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first decreased by 90% and then increased by 90%. The number so obtained is 81 less than the original number. The original number is:",
    options: [{ id: 1, text: "100" }, { id: 2, text: "200" }, { id: 3, text: "300" }, { id: 4, text: "400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of an article is increased by 250%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "71 3/7%" }, { id: 2, text: "75%" }, { id: 3, text: "80%" }, { id: 4, text: "250%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is first increased by 90% and then decreased by 90%. The net change in the price is:",
    options: [{ id: 1, text: "81% increase" }, { id: 2, text: "81% decrease" }, { id: 3, text: "No change" }, { id: 4, text: "90% decrease" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the radius of a circle is increased by 200%, then its area is increased by:",
    options: [{ id: 1, text: "200%" }, { id: 2, text: "300%" }, { id: 3, text: "700%" }, { id: 4, text: "800%" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first increased by 110% and then decreased by 110%. The net change is:",
    options: [{ id: 1, text: "121% decrease" }, { id: 2, text: "121% increase" }, { id: 3, text: "No change" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is increased by 300%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "75%" }, { id: 2, text: "80%" }, { id: 3, text: "90%" }, { id: 4, text: "300%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The population of a town increases by 35% annually. If the present population is 18225, the population 2 years ago was:",
    options: [{ id: 1, text: "10000" }, { id: 2, text: "11000" }, { id: 3, text: "12000" }, { id: 4, text: "13000" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of a commodity is decreased by 95% and consumption is increased by 95%, then the expenditure:",
    options: [{ id: 1, text: "Increases by 90.25%" }, { id: 2, text: "Decreases by 90.25%" }, { id: 3, text: "Increases by 95%" }, { id: 4, text: "Decreases by 95%" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A number is first decreased by 95% and then increased by 95%. The number so obtained is 90.25 less than the original number. The original number is:",
    options: [{ id: 1, text: "100" }, { id: 2, text: "200" }, { id: 3, text: "300" }, { id: 4, text: "400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If the price of an article is increased by 400%, by how much percent must a consumer reduce his consumption so as to keep the same expenditure?",
    options: [{ id: 1, text: "80%" }, { id: 2, text: "85%" }, { id: 3, text: "90%" }, { id: 4, text: "400%" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The price of an article is first increased by 100% and then decreased by 100%. The net change in the price is:",
    options: [{ id: 1, text: "100% increase" }, { id: 2, text: "100% decrease" }, { id: 3, text: "No change" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  }
];

async function addPercentageGateQuestions() {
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
    const percentageSection = await sectionModel.findOne({
      quizId: aptitudeQuiz._id,
      $or: [
        { name: { $regex: /percentage/i } },
        { description: { $regex: /percentage/i } }
      ],
      isActive: true
    });

    if (!percentageSection) {
      console.log('❌ Percentage section not found.');
      const allSections = await sectionModel.find({ quizId: aptitudeQuiz._id, isActive: true }).select('name description _id');
      allSections.forEach((s: any) => console.log(`   - "${s.name}" (${s.description || 'No description'})`));
      await app.close();
      return;
    }

    console.log(`✅ Found section: ${percentageSection.name} (${percentageSection._id})`);
    const existingCount = await questionModel.countDocuments({ quizId: aptitudeQuiz._id, sectionId: percentageSection.name.toLowerCase(), isActive: true });
    console.log(`ℹ️  Existing questions in section: ${existingCount}`);

    let addedCount = 0;
    let skippedCount = 0;

    console.log(`\n📝 Processing ${percentageQuestions.length} GATE-level Percentage questions...`);
    for (const q of percentageQuestions) {
      const existing = await questionModel.findOne({
        quizId: aptitudeQuiz._id,
        sectionId: percentageSection.name.toLowerCase(),
        questionText: q.questionText,
        isActive: true
      });

      if (existing) {
        skippedCount++;
        continue;
      }

      await questionModel.create({
        quizId: aptitudeQuiz._id,
        sectionId: percentageSection.name.toLowerCase(),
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
      if (addedCount % 10 === 0) console.log(`   ✓ Added ${addedCount} questions...`);
    }

    const totalQuestions = await questionModel.countDocuments({ quizId: aptitudeQuiz._id, sectionId: percentageSection.name.toLowerCase(), isActive: true });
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

addPercentageGateQuestions();

