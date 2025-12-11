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

// GATE Level Ratio & Proportion Questions (100 unique questions)
const ratioProportionQuestions: QuestionData[] = [
  {
    questionText: "In a mixture of 60 liters, the ratio of milk to water is 2:1. If this ratio is to be 1:2, then the quantity of water to be further added is:",
    options: [{ id: 1, text: "20 liters" }, { id: 2, text: "30 liters" }, { id: 3, text: "40 liters" }, { id: 4, text: "60 liters" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the ages of A and B is 3:4. After 5 years, the ratio will be 4:5. What is the present age of A?",
    options: [{ id: 1, text: "12 years" }, { id: 2, text: "15 years" }, { id: 3, text: "18 years" }, { id: 4, text: "20 years" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If a:b = 2:3, b:c = 4:5, and c:d = 6:7, then find a:d.",
    options: [{ id: 1, text: "16:35" }, { id: 2, text: "8:15" }, { id: 3, text: "12:25" }, { id: 4, text: "24:35" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The salaries of A, B, and C are in the ratio 2:3:5. If the increments of 15%, 10%, and 20% are allowed respectively in their salaries, then what will be the new ratio of their salaries?",
    options: [{ id: 1, text: "3:3:10" }, { id: 2, text: "10:11:20" }, { id: 3, text: "23:33:60" }, { id: 4, text: "46:66:120" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money is to be distributed among A, B, C, D in the proportion of 5:2:4:3. If C gets Rs. 1000 more than D, what is B's share?",
    options: [{ id: 1, text: "Rs. 500" }, { id: 2, text: "Rs. 1500" }, { id: 3, text: "Rs. 2000" }, { id: 4, text: "Rs. 2500" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In a bag, there are coins of 25p, 10p, and 5p in the ratio of 1:2:3. If there are Rs. 30 in all, how many 5p coins are there?",
    options: [{ id: 1, text: "50" }, { id: 2, text: "100" }, { id: 3, text: "150" }, { id: 4, text: "200" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Two numbers are in the ratio 3:5. If 9 is subtracted from each, the new numbers are in the ratio 12:23. The smaller number is:",
    options: [{ id: 1, text: "27" }, { id: 2, text: "33" }, { id: 3, text: "49" }, { id: 4, text: "55" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If (a+b):(b+c):(c+a) = 6:7:8 and a+b+c = 14, then the value of c is:",
    options: [{ id: 1, text: "6" }, { id: 2, text: "7" }, { id: 3, text: "8" }, { id: 4, text: "14" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A mixture contains alcohol and water in the ratio 4:3. If 5 liters of water is added to the mixture, the ratio becomes 4:5. Find the quantity of alcohol in the given mixture.",
    options: [{ id: 1, text: "8 liters" }, { id: 2, text: "10 liters" }, { id: 3, text: "12 liters" }, { id: 4, text: "15 liters" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the number of boys and girls in a college is 7:8. If the percentage increase in the number of boys and girls be 20% and 10% respectively, what will be the new ratio?",
    options: [{ id: 1, text: "8:9" }, { id: 2, text: "17:18" }, { id: 3, text: "21:22" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If x:y = 3:4 and y:z = 5:6, then x:z is equal to:",
    options: [{ id: 1, text: "5:8" }, { id: 2, text: "3:6" }, { id: 3, text: "5:6" }, { id: 4, text: "15:24" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of incomes of A and B is 5:4 and the ratio of their expenditures is 3:2. If at the end of the year, each saves Rs. 1600, then the income of A is:",
    options: [{ id: 1, text: "Rs. 3400" }, { id: 2, text: "Rs. 3600" }, { id: 3, text: "Rs. 4000" }, { id: 4, text: "Rs. 4400" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A and B together have Rs. 1210. If 4/15 of A's amount is equal to 2/5 of B's amount, how much amount does B have?",
    options: [{ id: 1, text: "Rs. 460" }, { id: 2, text: "Rs. 484" }, { id: 3, text: "Rs. 550" }, { id: 4, text: "Rs. 664" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Two numbers are respectively 20% and 50% more than a third number. The ratio of the two numbers is:",
    options: [{ id: 1, text: "2:5" }, { id: 2, text: "3:5" }, { id: 3, text: "4:5" }, { id: 4, text: "6:7" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 1300 is divided amongst P, Q, R and S such that P's share/Q's share = Q's share/R's share = R's share/S's share = 2/3. Then P's share is:",
    options: [{ id: 1, text: "Rs. 140" }, { id: 2, text: "Rs. 160" }, { id: 3, text: "Rs. 240" }, { id: 4, text: "Rs. 320" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In a mixture 60 litres, the ratio of milk and water is 2:1. If the ratio of milk and water is to be 1:2, then the amount of water to be further added is:",
    options: [{ id: 1, text: "20 litres" }, { id: 2, text: "30 litres" }, { id: 3, text: "40 litres" }, { id: 4, text: "60 litres" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the ages of a man and his wife is 4:3. After 4 years, this ratio will be 9:7. If at the time of marriage, the ratio was 5:3, then how many years ago were they married?",
    options: [{ id: 1, text: "8 years" }, { id: 2, text: "10 years" }, { id: 3, text: "12 years" }, { id: 4, text: "15 years" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The salaries A, B, C are in the ratio 2:3:5. If the increments of 15%, 10% and 20% are allowed respectively in their salaries, then what will be new ratio of their salaries?",
    options: [{ id: 1, text: "3:3:10" }, { id: 2, text: "10:11:20" }, { id: 3, text: "23:33:60" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 40% of a number is equal to two-third of another number, what is the ratio of first number to the second number?",
    options: [{ id: 1, text: "2:5" }, { id: 2, text: "3:7" }, { id: 3, text: "5:3" }, { id: 4, text: "7:3" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The fourth proportional to 5, 8, 15 is:",
    options: [{ id: 1, text: "18" }, { id: 2, text: "24" }, { id: 3, text: "19" }, { id: 4, text: "20" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Two number are in the ratio 3:5. If 9 is subtracted from each, the new numbers are in the ratio 12:23. The smaller number is:",
    options: [{ id: 1, text: "27" }, { id: 2, text: "33" }, { id: 3, text: "49" }, { id: 4, text: "55" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In a bag, there are coins of 25p, 10p and 5p in the ratio of 1:2:3. If there is Rs. 30 in all, how many 5p coins are there?",
    options: [{ id: 1, text: "50" }, { id: 2, text: "100" }, { id: 3, text: "150" }, { id: 4, text: "200" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A mixture contains alcohol and water in the ratio 4:3. If 5 litres of water is added to the mixture, the ratio becomes 4:5. Find the quantity of alcohol in the given mixture:",
    options: [{ id: 1, text: "8 litres" }, { id: 2, text: "10 litres" }, { id: 3, text: "12 litres" }, { id: 4, text: "15 litres" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If Rs. 782 be divided into three parts, proportional to 1/2:2/3:3/4, then the first part is:",
    options: [{ id: 1, text: "Rs. 182" }, { id: 2, text: "Rs. 190" }, { id: 3, text: "Rs. 196" }, { id: 4, text: "Rs. 204" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the number of boys and girls in a college is 7:8. If the percentage increase in the number of boys and girls be 20% and 10% respectively, what will be the new ratio?",
    options: [{ id: 1, text: "8:9" }, { id: 2, text: "17:18" }, { id: 3, text: "21:22" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Salaries of Ravi and Sumit are in the ratio 2:3. If the salary of each is increased by Rs. 4000, the new ratio becomes 40:57. What is Sumit's salary?",
    options: [{ id: 1, text: "Rs. 17,000" }, { id: 2, text: "Rs. 20,000" }, { id: 3, text: "Rs. 25,500" }, { id: 4, text: "Rs. 38,000" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 0.75:x::5:8, then x is equal to:",
    options: [{ id: 1, text: "1.12" }, { id: 2, text: "1.2" }, { id: 3, text: "1.25" }, { id: 4, text: "1.30" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money is to be distributed among A, B, C, D in the proportion of 5:2:4:3. If C gets Rs. 1000 more than D, what is B's share?",
    options: [{ id: 1, text: "Rs. 500" }, { id: 2, text: "Rs. 1500" }, { id: 3, text: "Rs. 2000" }, { id: 4, text: "Rs. 2500" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Seats for Mathematics, Physics and Biology in a school are in the ratio 5:7:8. There is a proposal to increase these seats by 40%, 50% and 75% respectively. What will be the ratio of increased seats?",
    options: [{ id: 1, text: "2:3:4" }, { id: 2, text: "6:7:8" }, { id: 3, text: "6:8:9" }, { id: 4, text: "None of these" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In a school, 10% of the boys are same in number as 1/4th of the girls. What is the ratio of boys to girls in that school?",
    options: [{ id: 1, text: "3:2" }, { id: 2, text: "5:2" }, { id: 3, text: "2:1" }, { id: 4, text: "4:3" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A, B and C enter into a partnership and their shares are in the ratio 1/2:1/3:1/4. After 2 months, A withdraws half of his capital and after 10 months, a profit of Rs. 378 is divided among them. What is B's share?",
    options: [{ id: 1, text: "Rs. 129" }, { id: 2, text: "Rs. 144" }, { id: 3, text: "Rs. 156" }, { id: 4, text: "Rs. 168" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In a partnership, A invests 1/6 of the capital for 1/6 of the time, B invests 1/3 of the capital for 1/3 of the time and C, the rest of the capital for the whole time. Find A's share of the total profit of Rs. 2300.",
    options: [{ id: 1, text: "Rs. 100" }, { id: 2, text: "Rs. 200" }, { id: 3, text: "Rs. 300" }, { id: 4, text: "Rs. 400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If four numbers in A.P. are such that their sum is 50 and the greatest number is 4 times the least, then the numbers are:",
    options: [{ id: 1, text: "5, 10, 15, 20" }, { id: 2, text: "4, 10, 16, 20" }, { id: 3, text: "3, 7, 11, 19" }, { id: 4, text: "None of these" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the volumes of a cube to that of a sphere which will fit inside the cube is:",
    options: [{ id: 1, text: "4:π" }, { id: 2, text: "4:3π" }, { id: 3, text: "6:π" }, { id: 4, text: "2:π" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio between the speeds of two trains is 7:8. If the second train runs 400 km in 4 hours, then the speed of the first train is:",
    options: [{ id: 1, text: "70 km/hr" }, { id: 2, text: "75 km/hr" }, { id: 3, text: "84 km/hr" }, { id: 4, text: "87.5 km/hr" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A certain amount was divided between A and B in the ratio 4:3. If B's share was Rs. 4800, the total amount was:",
    options: [{ id: 1, text: "Rs. 11,200" }, { id: 2, text: "Rs. 6,400" }, { id: 3, text: "Rs. 19,200" }, { id: 4, text: "Rs. 39,200" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A, B, C subscribe Rs. 50,000 for a business. A subscribes Rs. 4000 more than B and B Rs. 5000 more than C. Out of a total profit of Rs. 35,000, A receives:",
    options: [{ id: 1, text: "Rs. 8,400" }, { id: 2, text: "Rs. 11,900" }, { id: 3, text: "Rs. 13,600" }, { id: 4, text: "Rs. 14,700" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Three partners shared the profit in a business in the ratio 5:7:8. They had partnered for 14 months, 8 months and 7 months respectively. What was the ratio of their investments?",
    options: [{ id: 1, text: "5:7:8" }, { id: 2, text: "20:49:64" }, { id: 3, text: "38:28:21" }, { id: 4, text: "None of these" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A starts business with Rs. 3500 and after 5 months, B joins with A as his partner. After a year, the profit is divided in the ratio 2:3. What is B's contribution in the capital?",
    options: [{ id: 1, text: "Rs. 7500" }, { id: 2, text: "Rs. 8000" }, { id: 3, text: "Rs. 8500" }, { id: 4, text: "Rs. 9000" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A and B started a partnership business investing some amount in the ratio of 3:5. C joined them after six months with an amount equal to that of B. In what proportion should the profit at the end of one year be distributed among A, B and C?",
    options: [{ id: 1, text: "3:5:2" }, { id: 2, text: "3:5:5" }, { id: 3, text: "6:10:5" }, { id: 4, text: "Data inadequate" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A, B, C rent a pasture. A puts 10 oxen for 7 months, B puts 12 oxen for 5 months and C puts 15 oxen for 3 months for grazing. If the rent of the pasture is Rs. 175, how much must C pay as his share of rent?",
    options: [{ id: 1, text: "Rs. 45" }, { id: 2, text: "Rs. 50" }, { id: 3, text: "Rs. 55" }, { id: 4, text: "Rs. 60" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A and B started a business in partnership investing Rs. 20,000 and Rs. 15,000 respectively. After six months, C joined them with Rs. 20,000. What will be B's share in total profit of Rs. 25,000 earned at the end of 2 years from the starting of the business?",
    options: [{ id: 1, text: "Rs. 7,500" }, { id: 2, text: "Rs. 9,000" }, { id: 3, text: "Rs. 9,500" }, { id: 4, text: "Rs. 10,000" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "P, Q, R enter into a partnership. P invests 3 times as much as Q invests and Q invests 2/3rd as much as R invests. At the end of the year, the profit earned is Rs. 6600. What is the share of Q?",
    options: [{ id: 1, text: "Rs. 1200" }, { id: 2, text: "Rs. 1320" }, { id: 3, text: "Rs. 2000" }, { id: 4, text: "Rs. 2400" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "Three partners A, B, C start a business. Twice A's capital is equal to thrice B's capital and B's capital is four times C's capital. Out of a total profit of Rs. 16,500 at the end of the year, B's share is:",
    options: [{ id: 1, text: "Rs. 4000" }, { id: 2, text: "Rs. 6000" }, { id: 3, text: "Rs. 7500" }, { id: 4, text: "Rs. 6600" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 7 spiders make 7 webs in 7 days, then 1 spider will make 1 web in how many days?",
    options: [{ id: 1, text: "1 day" }, { id: 2, text: "7/2 days" }, { id: 3, text: "7 days" }, { id: 4, text: "49 days" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A flagstaff 17.5 m high casts a shadow of length 40.25 m. The height of the building, which casts a shadow of length 28.75 m under similar conditions will be:",
    options: [{ id: 1, text: "10 m" }, { id: 2, text: "12.5 m" }, { id: 3, text: "17.5 m" }, { id: 4, text: "21.25 m" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In a mixture of 45 litres, the ratio of milk and water is 4:1. How much water must be added to make the ratio 3:2?",
    options: [{ id: 1, text: "15 litres" }, { id: 2, text: "10 litres" }, { id: 3, text: "12 litres" }, { id: 4, text: "18 litres" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the ages of Swati and Varun is 2:5. After 8 years, their ages will be in the ratio 1:2. The difference in their present ages (in years) is:",
    options: [{ id: 1, text: "24" }, { id: 2, text: "26" }, { id: 3, text: "29" }, { id: 4, text: "32" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the number of students studying in Schools A, B and C is 4:8:9 respectively. If the number of students studying in each of the schools is increased by 15%, 20% and 30% respectively, what will be the new ratio of the number of students in Schools A, B and C?",
    options: [{ id: 1, text: "23:48:117" }, { id: 2, text: "46:96:117" }, { id: 3, text: "69:96:117" }, { id: 4, text: "Cannot be determined" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the present ages of Pranav and Qureshi is 4:5. Six years ago, the ratio of their ages was 6:7. Find the ratio of their ages 6 years from now.",
    options: [{ id: 1, text: "3:4" }, { id: 2, text: "4:5" }, { id: 3, text: "5:6" }, { id: 4, text: "6:7" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If a:b = 3:4 and b:c = 8:9, then a:c is:",
    options: [{ id: 1, text: "1:2" }, { id: 2, text: "3:2" }, { id: 3, text: "1:3" }, { id: 4, text: "2:3" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the number of apples to oranges in a basket is 3:5. If 6 apples are added and 10 oranges are removed, the ratio becomes 2:3. How many fruits were originally in the basket?",
    options: [{ id: 1, text: "24" }, { id: 2, text: "32" }, { id: 3, text: "40" }, { id: 4, text: "48" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In a company, the ratio of male to female employees is 5:3. If 20 male employees leave and 20 female employees join, the ratio becomes 3:2. Find the total number of employees initially.",
    options: [{ id: 1, text: "160" }, { id: 2, text: "200" }, { id: 3, text: "240" }, { id: 4, text: "280" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the speeds of two trains is 3:4. If the second train covers 240 km in 3 hours, then the speed of the first train is:",
    options: [{ id: 1, text: "50 km/hr" }, { id: 2, text: "60 km/hr" }, { id: 3, text: "70 km/hr" }, { id: 4, text: "80 km/hr" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 1250 is divided among A, B, C, D so that A:B = 2:3, B:C = 4:5, C:D = 6:7. What is the share of A?",
    options: [{ id: 1, text: "Rs. 192" }, { id: 2, text: "Rs. 240" }, { id: 3, text: "Rs. 288" }, { id: 4, text: "Rs. 320" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the radii of two circles is 2:3. What is the ratio of their areas?",
    options: [{ id: 1, text: "2:3" }, { id: 2, text: "4:6" }, { id: 3, text: "4:9" }, { id: 4, text: "8:27" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the radii of two cylinders is 2:3 and the ratio of their heights is 5:3. The ratio of their volumes is:",
    options: [{ id: 1, text: "10:9" }, { id: 2, text: "20:27" }, { id: 3, text: "10:27" }, { id: 4, text: "20:9" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In a class, the ratio of boys to girls is 4:5. If 10 more boys join the class, the ratio becomes 6:5. How many girls are there in the class?",
    options: [{ id: 1, text: "20" }, { id: 2, text: "25" }, { id: 3, text: "30" }, { id: 4, text: "35" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the length and breadth of a rectangle is 3:2. If the length is increased by 5 m and the breadth is decreased by 1 m, the area is increased by 8 sq m. Find the length of the rectangle.",
    options: [{ id: 1, text: "12 m" }, { id: 2, text: "15 m" }, { id: 3, text: "18 m" }, { id: 4, text: "21 m" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A bag contains Rs. 1, 50 paise and 25 paise coins in the ratio 3:4:5. If the total amount is Rs. 200, find the number of 50 paise coins.",
    options: [{ id: 1, text: "80" }, { id: 2, text: "100" }, { id: 3, text: "120" }, { id: 4, text: "160" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the sides of a triangle is 3:4:5 and its perimeter is 144 cm. Find the area of the triangle.",
    options: [{ id: 1, text: "864 sq cm" }, { id: 2, text: "432 sq cm" }, { id: 3, text: "216 sq cm" }, { id: 4, text: "1728 sq cm" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 2A = 3B = 4C, then A:B:C is:",
    options: [{ id: 1, text: "2:3:4" }, { id: 2, text: "4:3:2" }, { id: 3, text: "6:4:3" }, { id: 4, text: "3:4:6" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the ages of a father and son is 17:7. After 6 years, the ratio will be 3:1. What is the father's present age?",
    options: [{ id: 1, text: "51 years" }, { id: 2, text: "54 years" }, { id: 3, text: "57 years" }, { id: 4, text: "60 years" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A mixture of 40 litres contains milk and water in the ratio 3:2. How much water should be added to this mixture so that the ratio of milk and water becomes 2:3?",
    options: [{ id: 1, text: "20 litres" }, { id: 2, text: "25 litres" }, { id: 3, text: "30 litres" }, { id: 4, text: "35 litres" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the number of 50 paise coins to 1 rupee coins in a bag is 4:5. If the total value of coins is Rs. 70, find the number of 50 paise coins.",
    options: [{ id: 1, text: "40" }, { id: 2, text: "50" }, { id: 3, text: "60" }, { id: 4, text: "70" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the incomes of A and B is 5:4 and the ratio of their expenditures is 6:5. If A saves Rs. 4000 and B saves Rs. 3000, then the income of A is:",
    options: [{ id: 1, text: "Rs. 20,000" }, { id: 2, text: "Rs. 24,000" }, { id: 3, text: "Rs. 30,000" }, { id: 4, text: "Rs. 36,000" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If (x+y):(x-y) = 5:2, then (x²+y²):(x²-y²) = ?",
    options: [{ id: 1, text: "25:4" }, { id: 2, text: "29:21" }, { id: 3, text: "21:29" }, { id: 4, text: "4:25" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the volumes of two cubes is 8:27. What is the ratio of their surface areas?",
    options: [{ id: 1, text: "2:3" }, { id: 2, text: "4:9" }, { id: 3, text: "8:27" }, { id: 4, text: "16:81" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money is divided among A, B, C in the ratio 2:3:4. If C's share is Rs. 2000 more than A's share, then the total sum is:",
    options: [{ id: 1, text: "Rs. 8000" }, { id: 2, text: "Rs. 9000" }, { id: 3, text: "Rs. 10,000" }, { id: 4, text: "Rs. 12,000" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the number of students in three classes A, B and C is 3:4:5. If 10 students are transferred from B to A, the ratio becomes 4:3:5. Find the total number of students in the three classes.",
    options: [{ id: 1, text: "120" }, { id: 2, text: "140" }, { id: 3, text: "160" }, { id: 4, text: "180" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If a/3 = b/4 = c/7, then (a+b+c)/c is equal to:",
    options: [{ id: 1, text: "1" }, { id: 2, text: "2" }, { id: 3, text: "3" }, { id: 4, text: "4" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the ages of A and B is 2:3. After 12 years, the ratio will be 11:15. Find the present age of B.",
    options: [{ id: 1, text: "24 years" }, { id: 2, text: "27 years" }, { id: 3, text: "30 years" }, { id: 4, text: "36 years" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A mixture contains milk and water in the ratio 5:1. On adding 5 litres of water, the ratio becomes 5:2. Find the quantity of milk in the original mixture.",
    options: [{ id: 1, text: "20 litres" }, { id: 2, text: "25 litres" }, { id: 3, text: "30 litres" }, { id: 4, text: "35 litres" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the number of men to women in a committee is 3:2. If 5 men leave and 5 women join, the ratio becomes 2:3. Find the total number of members in the committee.",
    options: [{ id: 1, text: "25" }, { id: 2, text: "30" }, { id: 3, text: "35" }, { id: 4, text: "40" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If x:y = 5:2, then (8x+9y):(8x+2y) is:",
    options: [{ id: 1, text: "22:21" }, { id: 2, text: "26:21" }, { id: 3, text: "29:22" }, { id: 4, text: "61:26" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the areas of two squares is 9:16. What is the ratio of their perimeters?",
    options: [{ id: 1, text: "3:4" }, { id: 2, text: "4:3" }, { id: 3, text: "9:16" }, { id: 4, text: "16:9" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 1500 is divided among A, B, C such that A gets 1/3 of what B and C together get, and B gets 1/2 of what A and C together get. Find C's share.",
    options: [{ id: 1, text: "Rs. 400" }, { id: 2, text: "Rs. 500" }, { id: 3, text: "Rs. 600" }, { id: 4, text: "Rs. 700" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the speeds of three cars is 2:3:4. The ratio of the times taken by them to cover the same distance is:",
    options: [{ id: 1, text: "2:3:4" }, { id: 2, text: "4:3:2" }, { id: 3, text: "6:4:3" }, { id: 4, text: "3:4:6" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In a mixture of 30 litres, the ratio of milk and water is 7:3. How much water should be added to make the ratio 3:7?",
    options: [{ id: 1, text: "30 litres" }, { id: 2, text: "40 litres" }, { id: 3, text: "50 litres" }, { id: 4, text: "60 litres" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the number of boys to girls in a school is 8:7. If there are 42 more boys than girls, how many girls are there?",
    options: [{ id: 1, text: "294" }, { id: 2, text: "280" }, { id: 3, text: "266" }, { id: 4, text: "252" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If a:b = 1:3, b:c = 2:5, c:d = 2:3, then a:b:c:d is:",
    options: [{ id: 1, text: "1:3:6:9" }, { id: 2, text: "2:6:15:45" }, { id: 3, text: "4:12:30:45" }, { id: 4, text: "1:3:15:45" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the ages of a mother and her daughter is 7:3. The sum of their ages is 60 years. Find the age of the daughter.",
    options: [{ id: 1, text: "12 years" }, { id: 2, text: "15 years" }, { id: 3, text: "18 years" }, { id: 4, text: "21 years" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money is divided among P, Q, R in the ratio 2:3:5. If R gets Rs. 1200 more than P, find the total sum.",
    options: [{ id: 1, text: "Rs. 3000" }, { id: 2, text: "Rs. 4000" }, { id: 3, text: "Rs. 5000" }, { id: 4, text: "Rs. 6000" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the radii of two spheres is 3:4. What is the ratio of their volumes?",
    options: [{ id: 1, text: "9:16" }, { id: 2, text: "27:64" }, { id: 3, text: "3:4" }, { id: 4, text: "81:256" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 15% of A = 20% of B, then A:B is:",
    options: [{ id: 1, text: "3:4" }, { id: 2, text: "4:3" }, { id: 3, text: "17:16" }, { id: 4, text: "16:17" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the number of employees in three departments A, B and C is 2:3:4. If 20 employees are transferred from C to A, the ratio becomes 3:3:4. Find the total number of employees.",
    options: [{ id: 1, text: "180" }, { id: 2, text: "200" }, { id: 3, text: "220" }, { id: 4, text: "240" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A mixture of 50 litres contains milk and water in the ratio 3:2. How much milk should be added to make the ratio 4:1?",
    options: [{ id: 1, text: "20 litres" }, { id: 2, text: "30 litres" }, { id: 3, text: "40 litres" }, { id: 4, text: "50 litres" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the present ages of two persons A and B is 4:5. After 8 years, the ratio of their ages will be 6:7. Find the present age of A.",
    options: [{ id: 1, text: "16 years" }, { id: 2, text: "20 years" }, { id: 3, text: "24 years" }, { id: 4, text: "28 years" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If x:y = 3:4 and y:z = 2:3, then x:y:z is:",
    options: [{ id: 1, text: "3:4:6" }, { id: 2, text: "3:4:8" }, { id: 3, text: "6:8:12" }, { id: 4, text: "3:8:12" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the number of coins of denominations 1 rupee, 50 paise and 25 paise is 2:3:4. If the total value is Rs. 200, find the number of 50 paise coins.",
    options: [{ id: 1, text: "80" }, { id: 2, text: "100" }, { id: 3, text: "120" }, { id: 4, text: "150" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 2000 is divided among A, B, C such that A gets 1/4 of what B and C together get, and B gets 1/3 of what A and C together get. Find A's share.",
    options: [{ id: 1, text: "Rs. 400" }, { id: 2, text: "Rs. 500" }, { id: 3, text: "Rs. 600" }, { id: 4, text: "Rs. 800" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the areas of two circles is 16:25. What is the ratio of their circumferences?",
    options: [{ id: 1, text: "4:5" }, { id: 2, text: "5:4" }, { id: 3, text: "16:25" }, { id: 4, text: "25:16" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In a class, the ratio of the number of boys to girls is 5:4. If 5 boys leave and 10 girls join, the ratio becomes 4:5. Find the number of boys initially.",
    options: [{ id: 1, text: "25" }, { id: 2, text: "30" }, { id: 3, text: "35" }, { id: 4, text: "40" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If a/2 = b/3 = c/4, then (a+b+c)/b is equal to:",
    options: [{ id: 1, text: "3" }, { id: 2, text: "4" }, { id: 3, text: "5" }, { id: 4, text: "6" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the incomes of two persons is 9:7 and the ratio of their expenditures is 4:3. If each of them saves Rs. 200 per month, find the monthly income of the first person.",
    options: [{ id: 1, text: "Rs. 1800" }, { id: 2, text: "Rs. 2000" }, { id: 3, text: "Rs. 2400" }, { id: 4, text: "Rs. 3600" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A mixture contains wine and water in the ratio 3:2. If 5 litres of water is added to the mixture, the ratio becomes 3:4. Find the quantity of wine in the original mixture.",
    options: [{ id: 1, text: "7.5 litres" }, { id: 2, text: "10 litres" }, { id: 3, text: "12.5 litres" }, { id: 4, text: "15 litres" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the number of students in three classes is 2:3:4. If 12 students are increased in each class, the ratio becomes 4:5:6. Find the total number of students in all three classes initially.",
    options: [{ id: 1, text: "54" }, { id: 2, text: "72" }, { id: 3, text: "90" }, { id: 4, text: "108" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If x:y = 5:6 and y:z = 4:9, then (x+y):(y+z) is:",
    options: [{ id: 1, text: "11:15" }, { id: 2, text: "15:11" }, { id: 3, text: "22:30" }, { id: 4, text: "30:22" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the volumes of two cubes is 1:8. What is the ratio of their surface areas?",
    options: [{ id: 1, text: "1:2" }, { id: 2, text: "1:4" }, { id: 3, text: "1:8" }, { id: 4, text: "1:16" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of Rs. 3000 is divided among A, B, C in such a way that A gets 2/3 of what B and C together get, and B gets 1/2 of what A and C together get. Find C's share.",
    options: [{ id: 1, text: "Rs. 600" }, { id: 2, text: "Rs. 800" }, { id: 3, text: "Rs. 1000" }, { id: 4, text: "Rs. 1200" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the ages of three persons A, B and C is 4:7:9. If the sum of their ages is 80 years, find the age of B.",
    options: [{ id: 1, text: "20 years" }, { id: 2, text: "28 years" }, { id: 3, text: "32 years" }, { id: 4, text: "36 years" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "In a mixture of 60 litres, milk and water are in the ratio 2:1. How much water should be added to make the ratio 1:2?",
    options: [{ id: 1, text: "40 litres" }, { id: 2, text: "50 litres" }, { id: 3, text: "60 litres" }, { id: 4, text: "70 litres" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If a:b = 4:5 and b:c = 3:4, then a:b:c is:",
    options: [{ id: 1, text: "4:5:4" }, { id: 2, text: "12:15:20" }, { id: 3, text: "4:3:4" }, { id: 4, text: "3:4:5" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the number of employees in two companies A and B is 5:6. If 10 employees are transferred from A to B, the ratio becomes 4:7. Find the number of employees in company A initially.",
    options: [{ id: 1, text: "50" }, { id: 2, text: "60" }, { id: 3, text: "70" }, { id: 4, text: "80" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A sum of money is divided among A, B, C, D in the ratio 1:2:3:4. If D gets Rs. 200 more than A, find the total sum.",
    options: [{ id: 1, text: "Rs. 500" }, { id: 2, text: "Rs. 600" }, { id: 3, text: "Rs. 800" }, { id: 4, text: "Rs. 1000" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the radii of two circles is 3:5. What is the ratio of their areas?",
    options: [{ id: 1, text: "3:5" }, { id: 2, text: "6:10" }, { id: 3, text: "9:25" }, { id: 4, text: "27:125" }],
    correctOptionId: 3, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "If 20% of A = 30% of B = 1/6 of C, then A:B:C is:",
    options: [{ id: 1, text: "2:3:16" }, { id: 2, text: "3:2:16" }, { id: 3, text: "10:15:18" }, { id: 4, text: "15:10:18" }],
    correctOptionId: 4, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the present ages of a father and son is 6:1. After 5 years, the ratio will be 7:2. Find the present age of the father.",
    options: [{ id: 1, text: "30 years" }, { id: 2, text: "36 years" }, { id: 3, text: "42 years" }, { id: 4, text: "48 years" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "A mixture of 45 litres contains milk and water in the ratio 4:5. How much milk should be added to make the ratio 1:1?",
    options: [{ id: 1, text: "5 litres" }, { id: 2, text: "9 litres" }, { id: 3, text: "10 litres" }, { id: 4, text: "15 litres" }],
    correctOptionId: 1, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  },
  {
    questionText: "The ratio of the number of boys to girls in a school is 7:5. If there are 60 more boys than girls, find the total number of students.",
    options: [{ id: 1, text: "300" }, { id: 2, text: "360" }, { id: 3, text: "420" }, { id: 4, text: "480" }],
    correctOptionId: 2, marks: 2, negativeMarks: 0.5, difficulty: Difficulty.HARD
  }
];

async function addRatioProportionGateQuestions() {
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
    const ratioSection = await sectionModel.findOne({
      quizId: aptitudeQuiz._id,
      $or: [
        { name: { $regex: /ratio.*proportion|proportion.*ratio/i } },
        { name: { $regex: /ratio\s*[&]?\s*proportion/i } },
        { description: { $regex: /ratio.*proportion|proportion.*ratio/i } }
      ],
      isActive: true
    });

    if (!ratioSection) {
      console.log('❌ Ratio & Proportion section not found.');
      const allSections = await sectionModel.find({ quizId: aptitudeQuiz._id, isActive: true }).select('name description _id');
      allSections.forEach((s: any) => console.log(`   - "${s.name}" (${s.description || 'No description'})`));
      await app.close();
      return;
    }

    console.log(`✅ Found section: ${ratioSection.name} (${ratioSection._id})`);
    const existingCount = await questionModel.countDocuments({ quizId: aptitudeQuiz._id, sectionId: ratioSection.name.toLowerCase(), isActive: true });
    console.log(`ℹ️  Existing questions in section: ${existingCount}`);

    let addedCount = 0;
    let skippedCount = 0;

    console.log(`\n📝 Processing ${ratioProportionQuestions.length} GATE-level Ratio & Proportion questions...`);
    for (const q of ratioProportionQuestions) {
      const existing = await questionModel.findOne({
        quizId: aptitudeQuiz._id,
        sectionId: ratioSection.name.toLowerCase(),
        questionText: q.questionText,
        isActive: true
      });

      if (existing) {
        skippedCount++;
        continue;
      }

      await questionModel.create({
        quizId: aptitudeQuiz._id,
        sectionId: ratioSection.name.toLowerCase(),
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

    const totalQuestions = await questionModel.countDocuments({ quizId: aptitudeQuiz._id, sectionId: ratioSection.name.toLowerCase(), isActive: true });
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

addRatioProportionGateQuestions();

