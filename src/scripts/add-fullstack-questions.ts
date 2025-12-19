import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Quiz, QuizDocument } from '../database/schemas/quiz.schema';
import { Question, QuestionDocument, Difficulty } from '../database/schemas/question.schema';
import { Types } from 'mongoose';

interface QuestionData {
  questionText: string;
  options: Array<{ id: number; text: string }>;
  correctOptionId: number;
  marks?: number;
  negativeMarks?: number;
  difficulty?: Difficulty;
}

// Generate 50 questions for Frontend section
function generateFrontendQuestions(): QuestionData[] {
  const questions: QuestionData[] = [];
  
  const frontendTopics = [
    { topic: 'HTML', questions: [
      { q: 'What does HTML stand for?', opts: ['HyperText Markup Language', 'HighText Markup Language', 'HyperText Markdown Language', 'HyperTransfer Markup Language'], correct: 1 },
      { q: 'Which HTML tag is used for the largest heading?', opts: ['<h6>', '<h1>', '<heading>', '<head>'], correct: 2 },
      { q: 'What is the correct HTML element for inserting a line break?', opts: ['<break>', '<br>', '<lb>', '<line>'], correct: 2 },
      { q: 'Which attribute is used to define inline styles?', opts: ['styles', 'style', 'css', 'class'], correct: 2 },
      { q: 'What is the purpose of the <meta> tag?', opts: ['Define metadata', 'Create links', 'Add images', 'Style content'], correct: 1 },
    ]},
    { topic: 'CSS', questions: [
      { q: 'What does CSS stand for?', opts: ['Computer Style Sheets', 'Creative Style Sheets', 'Cascading Style Sheets', 'Colorful Style Sheets'], correct: 3 },
      { q: 'Which property is used to change the text color?', opts: ['text-color', 'color', 'font-color', 'text-style'], correct: 2 },
      { q: 'What is the correct CSS syntax for making all <p> elements bold?', opts: ['p {font-weight: bold;}', 'p {text: bold;}', '<p style="font-weight: bold">', 'p.bold {font-weight: bold;}'], correct: 1 },
      { q: 'Which property is used to change the background color?', opts: ['bgcolor', 'background-color', 'color-background', 'bg-color'], correct: 2 },
      { q: 'What is the default value of the position property?', opts: ['relative', 'absolute', 'static', 'fixed'], correct: 3 },
    ]},
    { topic: 'JavaScript', questions: [
      { q: 'Which of the following is a JavaScript data type?', opts: ['String', 'Integer', 'Float', 'Character'], correct: 1 },
      { q: 'What is the correct way to declare a variable in JavaScript?', opts: ['var x = 5;', 'variable x = 5;', 'v x = 5;', 'x := 5;'], correct: 1 },
      { q: 'Which method is used to add an element to the end of an array?', opts: ['push()', 'pop()', 'shift()', 'unshift()'], correct: 1 },
      { q: 'What is the result of typeof null?', opts: ['null', 'undefined', 'object', 'number'], correct: 3 },
      { q: 'Which operator is used for strict equality?', opts: ['==', '===', '=', '!='], correct: 2 },
    ]},
    { topic: 'React', questions: [
      { q: 'What is React?', opts: ['A database', 'A JavaScript library for building UIs', 'A server framework', 'A programming language'], correct: 2 },
      { q: 'What is JSX?', opts: ['JavaScript XML', 'Java Syntax Extension', 'JavaScript Extension', 'Java XML'], correct: 1 },
      { q: 'Which hook is used to manage state in functional components?', opts: ['useEffect', 'useState', 'useContext', 'useReducer'], correct: 2 },
      { q: 'What is the purpose of useEffect hook?', opts: ['Manage state', 'Handle side effects', 'Create components', 'Define props'], correct: 2 },
      { q: 'Which method is used to render React components?', opts: ['ReactDOM.render()', 'React.render()', 'DOM.render()', 'render()'], correct: 1 },
    ]},
    { topic: 'Vue.js', questions: [
      { q: 'What is Vue.js?', opts: ['A database', 'A JavaScript framework', 'A CSS framework', 'A server'], correct: 2 },
      { q: 'What is the Vue instance property for data?', opts: ['data', 'props', 'methods', 'computed'], correct: 1 },
      { q: 'Which directive is used for two-way data binding?', opts: ['v-bind', 'v-model', 'v-if', 'v-for'], correct: 2 },
      { q: 'What is a Vue component?', opts: ['A function', 'A reusable Vue instance', 'A variable', 'A method'], correct: 2 },
      { q: 'Which lifecycle hook runs after the component is mounted?', opts: ['created', 'mounted', 'updated', 'destroyed'], correct: 2 },
    ]},
    { topic: 'Angular', questions: [
      { q: 'What is Angular?', opts: ['A library', 'A TypeScript framework', 'A database', 'A server'], correct: 2 },
      { q: 'What is a component in Angular?', opts: ['A service', 'A class with template', 'A module', 'A directive'], correct: 2 },
      { q: 'Which decorator is used to define a component?', opts: ['@Component', '@Directive', '@Service', '@Module'], correct: 1 },
      { q: 'What is dependency injection in Angular?', opts: ['A design pattern', 'A function', 'A variable', 'A method'], correct: 1 },
      { q: 'Which service is used for HTTP requests?', opts: ['HttpService', 'HttpClient', 'Http', 'Request'], correct: 2 },
    ]},
    { topic: 'TypeScript', questions: [
      { q: 'What is TypeScript?', opts: ['A superset of JavaScript', 'A different language', 'A CSS framework', 'A database'], correct: 1 },
      { q: 'Which command compiles TypeScript to JavaScript?', opts: ['tsc', 'ts', 'compile', 'build'], correct: 1 },
      { q: 'What is the purpose of interfaces in TypeScript?', opts: ['Define types', 'Create classes', 'Import modules', 'Export functions'], correct: 1 },
      { q: 'Which keyword is used to define a type?', opts: ['type', 'interface', 'class', 'var'], correct: 1 },
      { q: 'What is a generic in TypeScript?', opts: ['A type variable', 'A function', 'A class', 'An interface'], correct: 1 },
    ]},
    { topic: 'Webpack', questions: [
      { q: 'What is Webpack?', opts: ['A framework', 'A module bundler', 'A database', 'A server'], correct: 2 },
      { q: 'What is the entry point in Webpack?', opts: ['The starting file', 'The output file', 'A plugin', 'A loader'], correct: 1 },
      { q: 'What are loaders in Webpack?', opts: ['Transform files', 'Bundle files', 'Minify code', 'Optimize images'], correct: 1 },
      { q: 'What is the purpose of plugins in Webpack?', opts: ['Transform files', 'Perform tasks', 'Load modules', 'Bundle code'], correct: 2 },
      { q: 'Which file is used for Webpack configuration?', opts: ['webpack.js', 'webpack.config.js', 'config.js', 'webpack.json'], correct: 2 },
    ]},
    { topic: 'Responsive Design', questions: [
      { q: 'What is responsive design?', opts: ['Design for mobile', 'Design for all devices', 'Design for desktop', 'Design for tablets'], correct: 2 },
      { q: 'What is a media query?', opts: ['A CSS feature', 'A JavaScript function', 'An HTML tag', 'A framework'], correct: 1 },
      { q: 'What is the mobile-first approach?', opts: ['Design for mobile first', 'Design for desktop first', 'Design for tablets first', 'No specific order'], correct: 1 },
      { q: 'Which unit is best for responsive design?', opts: ['px', 'em', 'rem', 'Both rem and em'], correct: 4 },
      { q: 'What is a breakpoint?', opts: ['A point where layout changes', 'A bug', 'A feature', 'A function'], correct: 1 },
    ]},
    { topic: 'DOM', questions: [
      { q: 'What does DOM stand for?', opts: ['Document Object Model', 'Data Object Model', 'Document Oriented Model', 'Data Oriented Model'], correct: 1 },
      { q: 'Which method selects an element by ID?', opts: ['getElementById()', 'getElementByClass()', 'getElement()', 'selectById()'], correct: 1 },
      { q: 'What is event delegation?', opts: ['Handling events on parent', 'Creating events', 'Deleting events', 'Stopping events'], correct: 1 },
      { q: 'Which method creates a new element?', opts: ['createElement()', 'newElement()', 'addElement()', 'makeElement()'], correct: 1 },
      { q: 'What is the purpose of addEventListener?', opts: ['Add event handler', 'Remove event', 'Create event', 'Delete event'], correct: 1 },
    ]},
  ];

  let questionNum = 1;
  for (const topic of frontendTopics) {
    for (const item of topic.questions) {
      questions.push({
        questionText: `${questionNum}. ${item.q}`,
        options: item.opts.map((text, idx) => ({ id: idx + 1, text })),
        correctOptionId: item.correct,
        marks: 5,
        negativeMarks: 0,
        difficulty: Difficulty.MEDIUM,
      });
      questionNum++;
    }
  }

  // If we need more questions, add generic ones
  while (questions.length < 50) {
    questions.push({
      questionText: `${questions.length + 1}. Which of the following is a frontend technology?`,
      options: [
        { id: 1, text: 'React' },
        { id: 2, text: 'Node.js' },
        { id: 3, text: 'MongoDB' },
        { id: 4, text: 'Express' },
      ],
      correctOptionId: 1,
      marks: 5,
      negativeMarks: 0,
      difficulty: Difficulty.MEDIUM,
    });
  }

  return questions.slice(0, 50);
}

// Generate 50 questions for Backend section
function generateBackendQuestions(): QuestionData[] {
  const questions: QuestionData[] = [];
  
  const backendTopics = [
    { topic: 'Node.js', questions: [
      { q: 'What is Node.js?', opts: ['A database', 'A JavaScript runtime', 'A framework', 'A library'], correct: 2 },
      { q: 'Which module is used for file system operations?', opts: ['fs', 'file', 'filesystem', 'fileSystem'], correct: 1 },
      { q: 'What is npm?', opts: ['Node Package Manager', 'Node Program Manager', 'Node Process Manager', 'Node Project Manager'], correct: 1 },
      { q: 'Which method is used to create a server?', opts: ['createServer()', 'makeServer()', 'newServer()', 'buildServer()'], correct: 1 },
      { q: 'What is the purpose of require()?', opts: ['Import modules', 'Export modules', 'Create modules', 'Delete modules'], correct: 1 },
    ]},
    { topic: 'Express.js', questions: [
      { q: 'What is Express.js?', opts: ['A database', 'A web framework', 'A language', 'A browser'], correct: 2 },
      { q: 'Which method handles GET requests?', opts: ['app.get()', 'app.post()', 'app.put()', 'app.delete()'], correct: 1 },
      { q: 'What is middleware?', opts: ['Functions that run between request and response', 'A database', 'A template', 'A route'], correct: 1 },
      { q: 'Which method is used to send JSON response?', opts: ['res.json()', 'res.send()', 'res.write()', 'res.end()'], correct: 1 },
      { q: 'What is routing?', opts: ['Defining endpoints', 'Creating servers', 'Managing databases', 'Handling errors'], correct: 1 },
    ]},
    { topic: 'REST API', questions: [
      { q: 'What does REST stand for?', opts: ['Representational State Transfer', 'Remote State Transfer', 'Resource State Transfer', 'Representative State Transfer'], correct: 1 },
      { q: 'Which HTTP method is used for creating resources?', opts: ['GET', 'POST', 'PUT', 'DELETE'], correct: 2 },
      { q: 'Which HTTP method is used for updating resources?', opts: ['GET', 'POST', 'PUT', 'DELETE'], correct: 3 },
      { q: 'What is the purpose of status codes?', opts: ['Indicate request result', 'Set headers', 'Define routes', 'Handle errors'], correct: 1 },
      { q: 'Which status code means "Created"?', opts: ['200', '201', '400', '404'], correct: 2 },
    ]},
    { topic: 'Database', questions: [
      { q: 'What is SQL?', opts: ['Structured Query Language', 'Simple Query Language', 'Standard Query Language', 'System Query Language'], correct: 1 },
      { q: 'What is NoSQL?', opts: ['Non-SQL databases', 'New SQL', 'Not SQL', 'Network SQL'], correct: 1 },
      { q: 'Which is a NoSQL database?', opts: ['MySQL', 'PostgreSQL', 'MongoDB', 'SQLite'], correct: 3 },
      { q: 'What is a primary key?', opts: ['Unique identifier', 'Foreign key', 'Index', 'Constraint'], correct: 1 },
      { q: 'What is normalization?', opts: ['Organizing database', 'Deleting data', 'Backing up data', 'Querying data'], correct: 1 },
    ]},
    { topic: 'MongoDB', questions: [
      { q: 'What is MongoDB?', opts: ['SQL database', 'NoSQL database', 'Graph database', 'Key-value store'], correct: 2 },
      { q: 'What is a collection in MongoDB?', opts: ['A table', 'A database', 'A document', 'A field'], correct: 1 },
      { q: 'What is a document in MongoDB?', opts: ['A record', 'A table', 'A database', 'A field'], correct: 1 },
      { q: 'Which method inserts a document?', opts: ['insertOne()', 'addOne()', 'createOne()', 'saveOne()'], correct: 1 },
      { q: 'Which method finds documents?', opts: ['find()', 'search()', 'get()', 'fetch()'], correct: 1 },
    ]},
    { topic: 'Authentication', questions: [
      { q: 'What is JWT?', opts: ['JSON Web Token', 'JavaScript Web Token', 'JSON Web Transfer', 'JavaScript Web Transfer'], correct: 1 },
      { q: 'What is the purpose of authentication?', opts: ['Verify identity', 'Store data', 'Process requests', 'Send emails'], correct: 1 },
      { q: 'What is hashing?', opts: ['Encrypting passwords', 'Storing passwords', 'Sending passwords', 'Deleting passwords'], correct: 1 },
      { q: 'What is bcrypt?', opts: ['Password hashing library', 'Database', 'Framework', 'Server'], correct: 1 },
      { q: 'What is session management?', opts: ['Managing user sessions', 'Storing data', 'Processing requests', 'Sending emails'], correct: 1 },
    ]},
    { topic: 'Security', questions: [
      { q: 'What is CORS?', opts: ['Cross-Origin Resource Sharing', 'Cross-Origin Request Sharing', 'Cross-Origin Resource Service', 'Cross-Origin Request Service'], correct: 1 },
      { q: 'What is SQL injection?', opts: ['Security vulnerability', 'Database feature', 'Query method', 'Data type'], correct: 1 },
      { q: 'What is XSS?', opts: ['Cross-Site Scripting', 'Cross-Site Service', 'Cross-Site Security', 'Cross-Site System'], correct: 1 },
      { q: 'What is HTTPS?', opts: ['Secure HTTP', 'HyperText Transfer Protocol Secure', 'HTTP Secure', 'All of the above'], correct: 4 },
      { q: 'What is rate limiting?', opts: ['Limiting request rate', 'Limiting data', 'Limiting users', 'Limiting servers'], correct: 1 },
    ]},
    { topic: 'Testing', questions: [
      { q: 'What is unit testing?', opts: ['Testing individual units', 'Testing entire app', 'Testing UI', 'Testing database'], correct: 1 },
      { q: 'What is integration testing?', opts: ['Testing components together', 'Testing units', 'Testing UI', 'Testing database'], correct: 1 },
      { q: 'Which is a testing framework for Node.js?', opts: ['Jest', 'React', 'Vue', 'Angular'], correct: 1 },
      { q: 'What is TDD?', opts: ['Test-Driven Development', 'Test Data Development', 'Test Design Development', 'Test Database Development'], correct: 1 },
      { q: 'What is mocking?', opts: ['Simulating dependencies', 'Creating tests', 'Running tests', 'Deleting tests'], correct: 1 },
    ]},
    { topic: 'Deployment', questions: [
      { q: 'What is CI/CD?', opts: ['Continuous Integration/Deployment', 'Continuous Integration/Development', 'Continuous Integration/Design', 'Continuous Integration/Database'], correct: 1 },
      { q: 'What is Docker?', opts: ['Containerization platform', 'Database', 'Framework', 'Language'], correct: 1 },
      { q: 'What is a container?', opts: ['Isolated environment', 'Database', 'Server', 'Framework'], correct: 1 },
      { q: 'What is Kubernetes?', opts: ['Container orchestration', 'Database', 'Framework', 'Language'], correct: 1 },
      { q: 'What is environment variables?', opts: ['Configuration variables', 'Database variables', 'Server variables', 'Framework variables'], correct: 1 },
    ]},
    { topic: 'Microservices', questions: [
      { q: 'What are microservices?', opts: ['Small independent services', 'Large services', 'Database services', 'UI services'], correct: 1 },
      { q: 'What is API Gateway?', opts: ['Entry point for APIs', 'Database', 'Server', 'Framework'], correct: 1 },
      { q: 'What is service discovery?', opts: ['Finding services', 'Creating services', 'Deleting services', 'Updating services'], correct: 1 },
      { q: 'What is load balancing?', opts: ['Distributing load', 'Increasing load', 'Decreasing load', 'Storing load'], correct: 1 },
      { q: 'What is a monolith?', opts: ['Single application', 'Multiple applications', 'Database', 'Server'], correct: 1 },
    ]},
  ];

  let questionNum = 1;
  for (const topic of backendTopics) {
    for (const item of topic.questions) {
      questions.push({
        questionText: `${questionNum}. ${item.q}`,
        options: item.opts.map((text, idx) => ({ id: idx + 1, text })),
        correctOptionId: item.correct,
        marks: 5,
        negativeMarks: 0,
        difficulty: Difficulty.MEDIUM,
      });
      questionNum++;
    }
  }

  // If we need more questions, add generic ones
  while (questions.length < 50) {
    questions.push({
      questionText: `${questions.length + 1}. Which of the following is a backend technology?`,
      options: [
        { id: 1, text: 'Node.js' },
        { id: 2, text: 'React' },
        { id: 3, text: 'Vue.js' },
        { id: 4, text: 'Angular' },
      ],
      correctOptionId: 1,
      marks: 5,
      negativeMarks: 0,
      difficulty: Difficulty.MEDIUM,
    });
  }

  return questions.slice(0, 50);
}

async function addFullStackQuestions() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const quizModel = app.get<Model<QuizDocument>>(getModelToken(Quiz.name));
  const questionModel = app.get<Model<QuestionDocument>>(getModelToken(Question.name));

  try {
    // Find the "Full Stack" quiz (handle variations in title)
    const quiz = await quizModel.findOne({ 
      title: { $regex: /^Full Stack/i }, 
      isActive: true 
    });
    
    if (!quiz) {
      console.log('❌ Quiz "Full Stack" not found. Please create it first.');
      await app.close();
      return;
    }

    console.log(`✅ Found quiz: "${quiz.title}" (ID: ${quiz._id})`);

    // Check if sections exist
    const sections = quiz.sections || [];
    const frontendSection = sections.find(s => s.toLowerCase() === 'frontend');
    const backendSection = sections.find(s => s.toLowerCase() === 'backend');

    if (!frontendSection) {
      console.log('❌ "Frontend" section not found in quiz. Please add it first.');
      await app.close();
      return;
    }

    if (!backendSection) {
      console.log('❌ "Backend" section not found in quiz. Please add it first.');
      await app.close();
      return;
    }

    console.log(`✅ Found sections: Frontend, Backend`);

    // Generate questions
    const frontendQuestions = generateFrontendQuestions();
    const backendQuestions = generateBackendQuestions();

    // Check existing questions
    const existingFrontendCount = await questionModel.countDocuments({
      quizId: quiz._id,
      sectionId: 'frontend',
      isActive: true,
    });

    const existingBackendCount = await questionModel.countDocuments({
      quizId: quiz._id,
      sectionId: 'backend',
      isActive: true,
    });

    console.log(`\n📊 Current question counts:`);
    console.log(`   Frontend: ${existingFrontendCount} questions`);
    console.log(`   Backend: ${existingBackendCount} questions`);

    // Add Frontend questions
    if (existingFrontendCount < 50) {
      const questionsToAdd = frontendQuestions.slice(existingFrontendCount);
      const questionsData = questionsToAdd.map(q => ({
        quizId: quiz._id,
        sectionId: 'frontend',
        questionText: q.questionText,
        options: q.options,
        correctOptionId: q.correctOptionId,
        marks: q.marks || 5,
        negativeMarks: q.negativeMarks || 0,
        difficulty: q.difficulty || Difficulty.MEDIUM,
        isActive: true,
      }));

      await questionModel.insertMany(questionsData);
      console.log(`\n✅ Added ${questionsToAdd.length} questions to Frontend section`);
    } else {
      console.log(`\nℹ️  Frontend section already has ${existingFrontendCount} questions (target: 50)`);
    }

    // Add Backend questions
    if (existingBackendCount < 50) {
      const questionsToAdd = backendQuestions.slice(existingBackendCount);
      const questionsData = questionsToAdd.map(q => ({
        quizId: quiz._id,
        sectionId: 'backend',
        questionText: q.questionText,
        options: q.options,
        correctOptionId: q.correctOptionId,
        marks: q.marks || 5,
        negativeMarks: q.negativeMarks || 0,
        difficulty: q.difficulty || Difficulty.MEDIUM,
        isActive: true,
      }));

      await questionModel.insertMany(questionsData);
      console.log(`\n✅ Added ${questionsToAdd.length} questions to Backend section`);
    } else {
      console.log(`\nℹ️  Backend section already has ${existingBackendCount} questions (target: 50)`);
    }

    // Final count
    const finalFrontendCount = await questionModel.countDocuments({
      quizId: quiz._id,
      sectionId: 'frontend',
      isActive: true,
    });

    const finalBackendCount = await questionModel.countDocuments({
      quizId: quiz._id,
      sectionId: 'backend',
      isActive: true,
    });

    console.log(`\n📊 Final question counts:`);
    console.log(`   Frontend: ${finalFrontendCount} questions`);
    console.log(`   Backend: ${finalBackendCount} questions`);
    console.log(`   Total: ${finalFrontendCount + finalBackendCount} questions`);

    console.log('\n✅ Script completed successfully!');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await app.close();
  }
}

addFullStackQuestions();

