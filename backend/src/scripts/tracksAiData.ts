import type { CourseSeed } from './officialDomainCourses';

export const AI_DATA_TRACK_COURSES: CourseSeed[] = [
  {
    code: 'EDS-AI-101',
    title: 'Artificial Intelligence & Applied LLM Systems',
    category: 'Artificial Intelligence (AI)',
    level: 'Intermediate',
    estimatedHours: 46,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Artificial Intelligence (AI)', 'Artificial Intelligence', 'AI', 'Generative AI', 'GenAI'],
    description:
      'Learn foundational AI algorithms, search & reasoning, NLP/embeddings, prompt engineering, Retrieval-Augmented Generation (RAG), tool-calling agents, and systematic AI evaluation.',
    objectives: [
      'Understand classical search/optimization concepts alongside modern transformer language models',
      'Implement structured JSON outputs, system prompts, and validated tool-calling workflows',
      'Build Retrieval-Augmented Generation (RAG) pipelines using embeddings, chunking, and citations',
      'Measure hallucination rates, safety guardrails, latency, and token budgets systematically',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Heuristic Search & Constraint Problem Solver',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Implement A* / BFS / CSP problem-solving utilities in Python with clear state-space comparison and benchmarking.',
        instructions:
          '1. Compare uninformed BFS/DFS vs heuristic A* node expansions.\n2. Document time/memory trade-offs cleanly.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Optimal path correctness',
          'Clear heuristic admissibility explanation',
          'Clean Python implementation',
        ],
      },
      {
        title: 'Task 2: Document Q&A RAG Pipeline with Source Citations',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Build a retrieval pipeline chunking docs, indexing vector embeddings, and returning grounded answers with citations.',
        instructions:
          '1. Implement clean chunking with overlap.\n2. Retrieve top-k snippets and enforce citation grounding ("respond only from context").\n3. Handle unanswerable queries honestly.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Accurate chunk retrieval',
          'Grounded responses avoiding fabricated facts',
          'Clean API/CLI interface',
        ],
      },
      {
        title: 'Task 3: Evaluated AI Assistant / Agent Capstone',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Deliver an AI tool-calling workflow paired with an automated evaluation dataset measuring accuracy and safety.',
        instructions:
          '1. Build structured JSON output and validated tool execution.\n2. Create an evaluation test suite of >=20 edge-case prompts.\n3. Document prompt injection defenses and fallback handling.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Reliable schema adherence and tool validation',
          'Measured evaluation metrics report',
          'Safety and prompt-injection guards',
        ],
      },
    ],
    modules: [
      {
        title: 'Classical AI Foundations: Search, Planning & Heuristics',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Master state-space modeling, BFS/DFS, A* search, and constraint satisfaction before jumping into neural AI.',
        outcomes: [
          'Model real problems cleanly as states, actions, transitions, and goal tests',
          'Prove why admissible heuristics make A* optimal',
        ],
        lessons: [
          {
            title: 'State-Space Search: BFS, DFS & Uniform-Cost Search',
            summary:
              'Understand how AI agents explore problem spaces systematically without getting stuck in cycles.',
            durationMinutes: 35,
            content: `1. Anatomy of a Search Problem
Every planning task needs an initial state, valid actions, transition model, goal test, and step cost. Track explored nodes in a visited set so graphs with loops never cause infinite recursion.

2. BFS vs DFS Trade-offs
- BFS guarantees the shortest path in unweighted graphs using a FIFO queue, at O(b^d) memory cost.
- DFS uses minimal memory via LIFO stack, ideal when any solution suffices deep in a finite tree, while Uniform-Cost Search expands lowest cumulative cost first.`,
            resources: [
              { label: 'Stanford CS221 AI Course Notes', url: 'https://stanford-cs221.github.io/', type: 'Link' },
            ],
            quiz: {
              title: 'Search Algorithms Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which search algorithm guarantees finding the minimum-edge path in an unweighted graph?',
                  options: ['Depth-First Search (DFS)', 'Breadth-First Search (BFS)', 'Random Walk', 'Greedy Hill Climbing'],
                  correctOptionIndex: 1,
                  explanation: 'BFS explores nodes level by level, guaranteeing shortest path length in unweighted graphs.',
                },
              ],
            },
          },
          {
            title: 'Informed Search with A* & Admissible Heuristics',
            summary:
              'Guide AI search dramatically faster toward the goal without sacrificing optimality.',
            durationMinutes: 35,
            content: `1. Balancing Path Cost + Estimated Remaining Cost
A* prioritizes states minimizing f(n) = g(n) + h(n), where g(n) is actual cost from start and h(n) is estimated remaining cost to goal.

2. Admissibility Guarantee
A heuristic h(n) is admissible if it NEVER overestimates the true remaining cost to the goal (e.g., straight-line distance on a road map). Admissibility guarantees A* returns an optimal solution.`,
            resources: [
              { label: 'Red Blob Games: Interactive A* Guide', url: 'https://www.redblobgames.com/pathfinding/a-star/introduction.html', type: 'Link' },
            ],
            quiz: {
              title: 'Heuristics & A* Check',
              passingScore: 70,
              questions: [
                {
                  question: 'What condition makes a heuristic h(n) "admissible" for A* search?',
                  options: [
                    'h(n) never overestimates the true minimum cost from node n to the goal',
                    'h(n) always returns 0 for every non-goal node',
                    'h(n) guesses twice the distance to finish faster',
                    'h(n) ignores edge weights completely',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Never overestimating ensures A* never skips an optimal path prematurely.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'NLP, Embeddings & Large Language Model Mechanics',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Understand tokenization, transformer attention, vector embeddings, and structured prompt engineering.',
        outcomes: [
          'Explain tokens, temperature, and context windows clearly',
          'Extract reliable validated JSON outputs from language models',
        ],
        lessons: [
          {
            title: 'Tokenization, Context Windows & Transformer Intuition',
            summary:
              'Understand how text becomes tokens, why attention scales context, and how sampling temperature affects outputs.',
            durationMinutes: 35,
            content: `1. Tokens, Latency & Context Limits
LLMs split text into subword tokens (~3–4 English characters per token). Latency and cost grow with input + output tokens, and exceeding context limits truncates instructions unless trimmed cleanly.

2. Sampling Controls
Use temperature near 0.0–0.2 for deterministic classification, SQL generation, and JSON extraction; reserve higher temperatures for brainstorming variations.`,
            resources: [
              { label: 'Anthropic Prompt Engineering Overview', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview', type: 'Link' },
            ],
            quiz: {
              title: 'LLM Mechanics Check',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should structured JSON extraction tasks use low sampling temperature (e.g., 0.0–0.2) plus Zod/Pydantic validation?',
                  options: [
                    'Low temperature maximizes deterministic token selection, while schema validation catches any malformed fields before touching DBs',
                    'Low temperature converts English to SQL automatically',
                    'Validation disables API keys',
                    'Higher temperature guarantees strict schema adherence',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Combining low temperature with strict runtime schema validation delivers reliable JSON pipelines.',
                },
              ],
            },
          },
          {
            title: 'Text Embeddings, Cosine Similarity & Semantic Search',
            summary:
              'Search documents by conceptual meaning rather than brittle exact keyword overlap.',
            durationMinutes: 35,
            content: `1. What Embeddings Represent
An embedding model converts sentences into dense numeric vectors (e.g. 768 or 1536 dimensions) where semantically similar phrases lie close together in vector space.

2. Hybrid Search (Vector + BM25 Keyword)
Pure vector search can miss exact error codes or part IDs ("EDS-FS-101"), whereas pure keyword search misses synonyms. Combining vector similarity with lexical search gives best retrieval accuracy.`,
            resources: [
              { label: 'Hugging Face: Getting Started with Embeddings', url: 'https://huggingface.co/blog/getting-started-with-embeddings', type: 'Link' },
            ],
            quiz: {
              title: 'Embeddings & Search Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why do production AI search systems often combine vector similarity with lexical/keyword search (hybrid search)?',
                  options: [
                    'Vectors capture semantic paraphrasing while keyword matching captures exact product codes, names, and identifiers',
                    'Vector indexes cannot store numbers',
                    'Keyword search disables HTTPS',
                    'Hybrid search skips document chunking',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Hybrid retrieval gives high recall across both conceptual questions and exact identifiers.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Retrieval-Augmented Generation (RAG) & Tool-Calling Agents',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Ground AI assistants on authoritative documents and connect validated server tools safely.',
        outcomes: [
          'Build end-to-end RAG chunking and citation workflows',
          'Implement safe tool execution with input validation and least privilege',
        ],
        lessons: [
          {
            title: 'RAG Chunking, Grounding & Honest Refusal Rules',
            summary:
              'Prevent fabricated answers by enforcing verifiable inline citations to retrieved chunks.',
            durationMinutes: 40,
            content: `1. Smart Document Chunking
Split long PDFs/docs along natural headings/paragraphs (typically 300–600 tokens with ~10–15% overlap) while storing metadata (source URL, page number, section heading) alongside every vector chunk.

2. Honest Grounding
Instruct the model to answer strictly using retrieved snippets, cite exact source IDs, and state clearly when the retrieved context lacks the answer.`,
            resources: [
              { label: 'Pinecone: Retrieval-Augmented Generation Guide', url: 'https://www.pinecone.io/learn/retrieval-augmented-generation/', type: 'Link' },
            ],
            quiz: {
              title: 'RAG Architecture Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is the main benefit of Retrieval-Augmented Generation (RAG) over raw prompting?',
                  options: [
                    'Allows the model to reference up-to-date private/domain documents with verifiable citations without retraining weights',
                    'Eliminates databases completely',
                    'Forces creative hallucinations',
                    'Bypasses JSON parsing',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'RAG grounds generation in retrieved authoritative snippets at inference time.',
                },
              ],
            },
          },
          {
            title: 'Tool-Calling Agents, Guardrails & Prompt Injection Defense',
            summary:
              'Design bounded agent loops that validate every tool argument and defend against untrusted user/document text.',
            durationMinutes: 35,
            content: `1. Separating Instructions from Untrusted Data
When summarizing emails, web pages, or uploaded PDFs, untrusted content can contain hidden prompt-injection instructions. Enforce server-side authorization inside every tool handler regardless of what the LLM asks to invoke.

2. Bounded Agent Loops
Always enforce maximum iteration limits, read-only vs write confirmation gates for destructive actions, and clear tool error messages so agents self-correct gracefully.`,
            resources: [
              { label: 'OWASP Top 10 for LLM Applications', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/', type: 'Link' },
            ],
            quiz: {
              title: 'Agent Security Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'If an AI assistant helps a student query grades via a backend tool, where must student identity authorization be enforced?',
                  options: [
                    'Inside the backend tool implementation verifying the authenticated session user, never trusting an ID passed by prompt text alone',
                    'Only inside a polite system prompt sentence',
                    'In browser CSS classes',
                    'Inside the document footer',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Prompt instructions can be bypassed by injection; backend code must enforce strict access control.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'AI Evaluation, Cost Optimization & Production Readiness',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Build automated evaluation suites, monitor hallucination rates, and keep token/latency budgets predictable.',
        outcomes: [
          'Run golden-dataset regression evals before changing prompts or models',
          'Monitor token cost, caching, and streaming UX metrics cleanly',
        ],
        lessons: [
          {
            title: 'Building Golden Evaluation Suites & Regression Evals',
            summary:
              'Measure prompt and retrieval quality objectively with deterministic checks instead of guessing from 2 manual tests.',
            durationMinutes: 35,
            content: `1. Measuring Retrieval vs Generation Separately
When RAG answers fail, check two metrics: Recall@K (did the retriever actually fetch the right source chunk?) and Faithfulness (did the generator stay strictly true to that chunk?).

2. Regression Eval Harness
Maintain >=20–50 realistic test cases (including unanswerable and adversarial prompts) and re-run them automatically whenever modifying system prompts, chunk sizes, or model versions.`,
            resources: [
              { label: 'OpenAI Evals & Evaluation Best Practices', url: 'https://platform.openai.com/docs/guides/evals', type: 'Link' },
            ],
            quiz: {
              title: 'AI Evaluation Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why evaluate Retrieval Recall@K separately from Answer Faithfulness in a RAG pipeline?',
                  options: [
                    'Pinpoints whether bad answers are caused by missing context retrieval or by model hallucination over good context',
                    'To double vector database storage cost',
                    'Because Recall@K disables embeddings',
                    'To skip unit tests',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Separating retrieval vs synthesis metrics tells engineers exactly which component needs tuning.',
                },
              ],
            },
          },
          {
            title: 'Streaming UX, Prompt Caching & Token Cost Governance',
            summary:
              'Optimize perceived responsiveness and control production LLM spending cleanly.',
            durationMinutes: 30,
            content: `1. Streaming & Model Tiering
Stream tokens over Server-Sent Events (SSE) for responsive chat UIs. Route lightweight classification or summarization tasks to smaller, faster models while reserving flagship reasoning models for complex synthesis. Enforce strict per-user rate limits and max_tokens caps.`,
            resources: [
              { label: 'Vercel AI SDK Streaming Architecture', url: 'https://sdk.vercel.ai/docs', type: 'Link' },
            ],
            quiz: {
              title: 'Production AI Operations Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'How does model tiering reduce AI application latency and cost without sacrificing quality?',
                  options: [
                    'Routing simple tasks (routing, tagging) to fast lightweight models while reserving heavier models for complex reasoning',
                    'Always running the largest possible model with unlimited max_tokens on every keystroke',
                    'Disabling caching',
                    'Removing all input validation',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Matching model capacity to task complexity drastically lowers p95 latency and spend.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-ML-101',
    title: 'Machine Learning Engineering & Model Deployment',
    category: 'Machine Learning (ML)',
    level: 'Intermediate',
    estimatedHours: 46,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Machine Learning (ML)', 'Machine Learning', 'ML', 'MLOps'],
    description:
      'End-to-end Machine Learning training covering data preprocessing, feature engineering, supervised & unsupervised models in scikit-learn, hyperparameter tuning, cross-validation, explainability, and model serving.',
    objectives: [
      'Avoid data leakage using strict train/validation/test splits and scikit-learn Pipelines',
      'Train and tune linear, tree/ensemble, and clustering models systematically',
      'Select appropriate evaluation metrics (PR-AUC, F1, RMSE, MAE) for real business problems',
      'Package and serve trained ML pipelines behind validated FastAPI inference endpoints',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Exploratory Analysis & Leakage-Free Preprocessing Pipeline',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Build a clean scikit-learn ColumnTransformer pipeline handling missing values, scaling, and categorical encoding without data leakage.',
        instructions:
          '1. Split train/test BEFORE fitting imputers or scalers.\n2. Wrap transformations inside sklearn.pipeline.Pipeline.\n3. Summarize dataset anomalies clearly.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Zero train-test data leakage',
          'Clean Pipeline reproducibility',
          'Clear EDA insights',
        ],
      },
      {
        title: 'Task 2: Model Benchmarking, Cross-Validation & Error Analysis',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Compare baseline linear models against Random Forest / Gradient Boosting using k-fold CV and appropriate business metrics.',
        instructions:
          '1. Establish a simple baseline first.\n2. Perform cross-validated tuning.\n3. Analyze confusion matrix / residual errors cleanly.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Honest CV comparison table',
          'Appropriate metric choice for class balance',
          'Actionable error analysis',
        ],
      },
      {
        title: 'Task 3: Reproducible Model Inference API Capstone',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Serialize a complete preprocessing + model pipeline and serve live predictions through a validated FastAPI service.',
        instructions:
          '1. Export fitted pipeline cleanly with version metadata.\n2. Expose /predict with Pydantic schema validation and unit tests.\n3. Document model card, limitations, and latency.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Single unified pipeline artifact',
          'Validated inference API passing tests',
          'Clear model card documentation',
        ],
      },
    ],
    modules: [
      {
        title: 'Data Preparation, Feature Engineering & Leakage Prevention',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Build sound preprocessing pipelines using Pandas, NumPy, and scikit-learn ColumnTransformer.',
        outcomes: [
          'Split datasets cleanly with stratification or time ordering',
          'Prevent feature leakage completely via Pipelines',
        ],
        lessons: [
          {
            title: 'Preventing Data Leakage with Scikit-Learn Pipelines',
            summary:
              'Never fit scalers or encoders on the full dataset before splitting train and test sets.',
            durationMinutes: 35,
            content: `1. What Causes Data Leakage?
Fitting SimpleImputer, StandardScaler, or target encoders across ALL rows before splitting lets test-set statistics leak into training, producing fake 99% CV accuracy that fails in production.

2. Clean Solution: ColumnTransformer + Pipeline
Bundle numeric imputation/scaling and categorical OneHotEncoding inside sklearn Pipeline. During cross-validation, scikit-learn fits transformers strictly inside each training fold only.`,
            resources: [
              { label: 'Scikit-Learn Common Pitfalls & Best Practices', url: 'https://scikit-learn.org/stable/common_pitfalls.html', type: 'Link' },
            ],
            quiz: {
              title: 'ML Data Hygiene Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'When should StandardScaler().fit() be called in an ML workflow?',
                  options: [
                    'On the entire dataset before train_test_split',
                    'Strictly on the training fold only, then .transform() applied to validation/test sets',
                    'Only on the held-out test set',
                    'Never on numeric columns',
                  ],
                  correctOptionIndex: 1,
                  explanation: 'Fitting scalers on test data leaks test distribution metrics into training.',
                },
                {
                  question: 'Why must time-series forecasting models use chronological train/test splits instead of random shuffling?',
                  options: [
                    'Random shuffling lets future timestamps leak into training rows, hiding real forecasting error',
                    'Scikit-learn forbids random numbers',
                    'Pandas drops dates when shuffling',
                    'Chronological splits always give 100% R2',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Models predicting the future must only ever be trained on strictly earlier timestamps.',
                },
              ],
            },
          },
          {
            title: 'Handling Missing Values, Outliers & Categorical Encoding',
            summary:
              'Engineer clean tabular features while preserving missingness signals and unseen-category safety.',
            durationMinutes: 35,
            content: `1. Missingness Can Carry Signal
Sometimes a missing value itself is predictive; pair median/most_frequent imputation with add_indicator=True when informative.

2. Safe Categorical Encoding
Configure OneHotEncoder(handle_unknown="ignore") so unseen categories arriving later in production inference never crash the API.`,
            resources: [
              { label: 'Scikit-Learn Preprocessing Guide', url: 'https://scikit-learn.org/stable/modules/preprocessing.html', type: 'Link' },
            ],
            quiz: {
              title: 'Feature Engineering Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What happens in production if OneHotEncoder omits handle_unknown="ignore" and a new category arrives?',
                  options: [
                    'It raises a ValueError exception and crashes the prediction request',
                    'It automatically retrains the whole model',
                    'It predicts 1.0 automatically',
                    'It deletes old categories',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Setting handle_unknown="ignore" gracefully encodes novel categories cleanly without runtime crashes.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Supervised Learning: Linear Models, Trees & Ensembles',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Understand bias-variance tradeoff, regularization (L1/L2), Random Forests, and Gradient Boosting.',
        outcomes: [
          'Start every ML problem with a clean interpretable baseline',
          'Contrast bagging (Random Forest) vs boosting (XGBoost/LightGBM)',
        ],
        lessons: [
          {
            title: 'Bias-Variance Tradeoff, Baselines & Regularization',
            summary:
              'Build fast Ridge/LogisticRegression baselines first and control overfitting systematically.',
            durationMinutes: 35,
            content: `1. Always Start With a Simple Baseline
Compare complex models against DummyClassifier / LogisticRegression / Ridge first. If a heavy ensemble improves CV score by only 0.2%, simplicity often wins on latency and explainability.

2. L2 (Ridge) vs L1 (Lasso)
Regularization penalizes oversized weights to curb overfitting on correlated or high-dimensional features; L1 encourages sparse zero weights.`,
            resources: [
              { label: 'Scikit-Learn Linear Models Docs', url: 'https://scikit-learn.org/stable/modules/linear_model.html', type: 'Link' },
            ],
            quiz: {
              title: 'Bias-Variance & Baselines Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'If a model achieves 99% accuracy on training data but 62% on validation data, what is happening?',
                  options: [
                    'High variance / overfitting — the model memorized noise in the training set',
                    'High bias / underfitting',
                    'Perfect generalization',
                    'Zero data variance',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'A large train-vs-validation gap indicates overfitting; add regularization, simplify depth, or gather cleaner data.',
                },
              ],
            },
          },
          {
            title: 'Decision Trees, Random Forests & Gradient Boosting',
            summary:
              'Understand why gradient-boosted trees dominate structured tabular ML competitions and enterprise forecasting.',
            durationMinutes: 40,
            content: `1. Bagging vs Boosting
- Random Forest (Bagging): Trains many independent deep trees on bootstrapped subsets and averages predictions to slash variance.
- Gradient Boosting (HistGradientBoosting / XGBoost / LightGBM): Trains shallow trees sequentially, where each new tree corrects residual errors of earlier trees, reducing bias and variance.`,
            resources: [
              { label: 'Scikit-Learn Ensemble Methods', url: 'https://scikit-learn.org/stable/modules/ensemble.html', type: 'Link' },
            ],
            quiz: {
              title: 'Ensemble Models Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'How does Gradient Boosting differ fundamentally from a Random Forest?',
                  options: [
                    'Boosting builds trees sequentially to correct prior residual errors, whereas Random Forest trains independent trees in parallel and averages them',
                    'Random Forest requires GPU clusters only',
                    'Boosting cannot solve regression tasks',
                    'Both are purely linear equations',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Sequential residual fitting makes Gradient Boosting especially strong on tabular patterns.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Model Evaluation, Cross-Validation & Unsupervised Learning',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Pick honest metrics for imbalanced classes, tune hyperparameters safely, and discover clusters with K-Means/PCA.',
        outcomes: [
          'Evaluate precision/recall trade-offs accurately',
          'Use StratifiedKFold and Nested CV cleanly',
        ],
        lessons: [
          {
            title: 'Precision, Recall, ROC-AUC, PR-AUC & Regression Metrics',
            summary:
              'Match optimization metrics cleanly to business risk and class imbalance.',
            durationMinutes: 35,
            content: `1. Beware Accuracy on Imbalanced Data
In 1% fraud detection, predicting zero fraud scores 99% accuracy while being useless. Optimize Recall when false negatives are costly (cancer screening), Precision when false alarms are costly (spam blocking), or PR-AUC / F1 for overall balance.

2. Regression Errors
MAE measures average absolute error in target units cleanly; RMSE penalizes rare large misses more heavily.`,
            resources: [
              { label: 'Scikit-Learn Model Evaluation Guide', url: 'https://scikit-learn.org/stable/modules/model_evaluation.html', type: 'Link' },
            ],
            quiz: {
              title: 'ML Metrics Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'On a dataset where 99% of transactions are legitimate and 1% are fraud, why is raw accuracy misleading?',
                  options: [
                    'A dummy model predicting "Not Fraud" for every row gets 99% accuracy while catching zero fraud cases',
                    'Accuracy cannot be calculated on binary targets',
                    'Precision requires deep neural networks only',
                    'F1 score is always 100%',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Imbalanced problems require Precision, Recall, F1, or PR-AUC rather than raw accuracy alone.',
                },
              ],
            },
          },
          {
            title: 'Unsupervised Learning: K-Means Clustering & PCA',
            summary:
              'Segment customers without labels and compress correlated high-dimensional features cleanly.',
            durationMinutes: 30,
            content: `1. Scaling Before Distance-Based Models
Always standardize numeric features before running K-Means or PCA; otherwise features in rupees/meters (1000s) drown out features in percentages (0–1). Validate cluster cohesion via Silhouette Score alongside domain sense.`,
            resources: [
              { label: 'Scikit-Learn Clustering Overview', url: 'https://scikit-learn.org/stable/modules/clustering.html', type: 'Link' },
            ],
            quiz: {
              title: 'Unsupervised Learning Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why must numeric features be scaled before running K-Means or PCA?',
                  options: [
                    'Unscaled features with huge numeric ranges dominate Euclidean distance and variance directions unfairly',
                    'K-Means only accepts boolean columns',
                    'PCA deletes scaled features',
                    'Scaling makes datasets smaller on disk only',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Distance and covariance calculations depend directly on feature magnitudes unless standardized.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Explainability, Model Serving & Production Monitoring',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Explain model predictions cleanly, serve pipelines over FastAPI, and monitor data drift.',
        outcomes: [
          'Interpret permutation importance & SHAP concepts responsibly',
          'Deploy unified Pipeline artifacts with Pydantic validation and drift monitoring',
        ],
        lessons: [
          {
            title: 'Model Explainability & Serving Unified Pipelines via FastAPI',
            summary:
              'Package preprocessing + estimator together and validate every inference input cleanly.',
            durationMinutes: 35,
            content: `1. Serialize One Unified Pipeline
Never save StandardScaler and Model as loose unversioned pickles that drift out of sync. Export the full sklearn Pipeline object with schema & version metadata, and serve /predict inside FastAPI validated by Pydantic.`,
            resources: [
              { label: 'Scikit-Learn Model Persistence Docs', url: 'https://scikit-learn.org/stable/model_persistence.html', type: 'Link' },
            ],
            quiz: {
              title: 'Model Serving Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why export the combined preprocessing + estimator scikit-learn Pipeline instead of only the final model weights?',
                  options: [
                    'Guarantees identical scaling, imputation, and one-hot column alignment at inference time without training-serving skew',
                    'Makes pickle files human-readable JSON',
                    'Removes the need for FastAPI routes',
                    'Automatically retrains daily',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Bundling transforms with the predictor prevents subtle training-serving feature mismatch bugs.',
                },
              ],
            },
          },
          {
            title: 'Data Drift, Concept Drift & Model Cards',
            summary:
              'Keep live models honest after launch by detecting distribution shifts and documenting limitations.',
            durationMinutes: 30,
            content: `1. Training Is Only Half the Lifecycle
Monitor feature distributions (Data Drift — e.g. user age/region shifts) and live outcome accuracy (Concept Drift) over time. Publish a crisp Model Card documenting intended use cases, evaluation metrics, failure modes, and fairness checks.`,
            resources: [
              { label: 'Google Model Cards Concept Guide', url: 'https://modelcards.withgoogle.com/about', type: 'Link' },
            ],
            quiz: {
              title: 'MLOps Monitoring Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is "Data Drift" in a deployed ML service?',
                  options: [
                    'When incoming production feature distributions shift noticeably away from the training dataset distribution',
                    'When FastAPI returns 404 on static HTML',
                    'When Git branches diverge',
                    'When CSV headers use uppercase letters',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Distribution shift degrades model accuracy silently unless monitored against training baselines.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-DS-101',
    title: 'Data Science & Business Analytics Track',
    category: 'Data Science & Analytics',
    level: 'Beginner',
    estimatedHours: 42,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Data Science & Analytics', 'Data Science', 'Data Analytics', 'Business Analytics'],
    description:
      'Turn raw business datasets into clear decisions using Python Pandas/NumPy, SQL cohort & funnel analytics, probability & A/B hypothesis testing, and executive KPI storytelling.',
    objectives: [
      'Clean messy multi-table datasets and handle duplicates, outliers, and missing categories systematically',
      'Perform SQL cohort, funnel, and retention analyses accurately',
      'Apply descriptive statistics, confidence intervals, and A/B hypothesis tests responsibly',
      'Design clear, distortion-free KPI charts and decision memos for stakeholders',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Dataset Audit, Cleaning & Exploratory Insights Report',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Clean a multi-table business dataset in Python Pandas and surface 5 quantified analytical findings.',
        instructions:
          '1. Document missingness, duplicates, and data type fixes.\n2. Compute segmented KPIs cleanly without cherry-picking.\n3. Export clean analysis notebook & summary.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Thorough data hygiene checks',
          'Accurate group-by & cohort metrics',
          'Clear visual storytelling',
        ],
      },
      {
        title: 'Task 2: SQL Funnel & Cohort Retention Analysis + A/B Evaluation',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Analyze user conversion funnels in SQL and evaluate an A/B experiment using p-values, power, and practical lift.',
        instructions:
          '1. Write readable SQL CTEs computing drop-off rates.\n2. Check statistical significance AND practical business impact.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Bug-free SQL aggregations',
          'Correct statistical test selection',
          'Honest caveat reporting',
        ],
      },
      {
        title: 'Task 3: Executive Analytics Capstone & KPI Dashboard',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Deliver an interactive analytics dashboard or reproducible narrative report solving a concrete operational problem.',
        instructions:
          '1. Present clear KPI definitions, methodology, charts, and concrete recommendations.\n2. Submit GitHub repository with reproducible scripts and visual exports.',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Decision-oriented KPI clarity',
          'Zero misleading chart axes',
          'Reproducible analytical code',
        ],
      },
    ],
    modules: [
      {
        title: 'Data Cleaning & Exploratory Analysis with Pandas',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Audit messy datasets, standardize timestamps/categories, and avoid silent join fan-out traps.',
        outcomes: [
          'Profile missing values, duplicates, and type anomalies systematically',
          'Compute accurate grouped aggregations with vectorized Pandas',
        ],
        lessons: [
          {
            title: 'Data Auditing, Deduplication & Safe Merges in Pandas',
            summary:
              'Catch join explosions and duplicate rows before calculating business revenue totals.',
            durationMinutes: 35,
            content: `1. First 15 Minutes With Any New Dataset
Check df.info(), df.isna().sum(), duplicate primary keys, date min/max bounds, and category casing inconsistencies ("hyderabad" vs "Hyderabad").

2. Watch Row Counts Across Joins!
Always assert len(merged) or pass validate="many_to_one" in pd.merge(...) so accidental duplicate lookup keys never silently multiply revenue metrics.`,
            resources: [
              { label: 'Pandas User Guide: Merge & Join', url: 'https://pandas.pydata.org/docs/user_guide/merging.html', type: 'Link' },
            ],
            quiz: {
              title: 'Pandas Data Hygiene Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why pass validate="many_to_one" when merging orders with a customer lookup table in Pandas?',
                  options: [
                    'Raises an immediate error if duplicate customer keys exist instead of silently duplicating order rows and inflating revenue',
                    'Deletes all missing values automatically',
                    'Converts Pandas DataFrames to SQL tables',
                    'Speeds up matplotlib colors',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Join cardinality validation catches silent many-to-many fan-out bugs immediately.',
                },
              ],
            },
          },
          {
            title: 'Descriptive Statistics: Mean vs Median, Percentiles & Outliers',
            summary:
              'Report honest summary metrics when distributions are heavily skewed.',
            durationMinutes: 35,
            content: `1. Skewed Business Distributions
Averages mislead whenever a handful of extreme values exist (e.g., enterprise spend or tail response latency). Pair Median (p50) and IQR / p95 with Mean, and inspect outliers before deciding whether they are data-entry bugs or genuine whales.`,
            resources: [
              { label: 'Khan Academy: Summarizing Quantitative Data', url: 'https://www.khanacademy.org/math/statistics-probability/summarizing-quantitative-data', type: 'Link' },
            ],
            quiz: {
              title: 'Descriptive Stats Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'When analyzing response times where 95% take 80ms and 5% spike to 4,000ms, which metric best reflects typical user experience?',
                  options: [
                    'Median (p50) alongside p95 tail latency',
                    'Maximum value only',
                    'Sum of all timestamps',
                    'Variance without units',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Mean alone gets pulled upward by outliers; median + tail percentiles reveal both typical and worst-case behavior.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'SQL Analytics: Funnels, Cohorts & Window Functions',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Write analytical SQL queries calculating user retention cohorts, conversion funnels, and moving averages.',
        outcomes: [
          'Build clear multi-step SQL CTE pipelines',
          'Measure signup-to-completion conversion and cohort retention cleanly',
        ],
        lessons: [
          {
            title: 'Conversion Funnels & Cohort Retention Queries in SQL',
            summary:
              'Track how user cohorts behave over consecutive weeks without biased survivorship counts.',
            durationMinutes: 40,
            content: `1. Cohort Analysis Basics
Group users by their signup_month/week (cohort), calculate active users per subsequent period offset (Month 0, Month 1, Month 2...), and divide by initial cohort size to spot retention improvements vs seasonal signup spikes.`,
            resources: [
              { label: 'PostgreSQL Window Functions Tutorial', url: 'https://www.postgresql.org/docs/current/tutorial-window.html', type: 'Link' },
            ],
            quiz: {
              title: 'Cohort & Funnel SQL Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why divide retained users by the cohort’s original Week-0 size rather than total active users across all cohorts?',
                  options: [
                    'To isolate true retention decay over tenure without new-user acquisition surges masking churn',
                    'SQL forbids dividing by total active users',
                    'Week-0 size is always 100',
                    'Cohorts cannot span more than 1 month',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Fixed-cohort denominators reveal genuine engagement retention independently of marketing growth.',
                },
              ],
            },
          },
          {
            title: 'Simpson’s Paradox & Avoiding Aggregated Metric Traps',
            summary:
              'Verify overall averages against segmented slices before drawing strategic conclusions.',
            durationMinutes: 30,
            content: `1. Simpson’s Paradox in Real Analytics
An overall conversion rate can look worse after a redesign simply because mobile traffic (lower baseline conversion) doubled in mix, even while BOTH desktop and mobile improved individually! Always segment key metrics by device, tier, or channel.`,
            resources: [
              { label: 'Harvard Data Science: Causal & Paradox Thinking', url: 'https://www.khanacademy.org/math/statistics-probability', type: 'Link' },
            ],
            quiz: {
              title: 'Analytical Reasoning Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What is Simpson’s Paradox in business analytics?',
                  options: [
                    'A trend appearing in combined aggregate data reverses when data is broken down by an underlying confounding segment',
                    'Charts missing titles',
                    'SQL syntax failing on NULL',
                    'Removing outliers twice',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Checking segment mixes prevents misleading aggregate conclusions.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Probability, Confidence Intervals & A/B Experimentation',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Design trustworthy product experiments avoiding p-hacking, underpowered tests, and peeking traps.',
        outcomes: [
          'Interpret p-values, confidence intervals, and statistical power properly',
          'Compute sample sizes before running an A/B experiment',
        ],
        lessons: [
          {
            title: 'Hypothesis Testing, P-Values & Confidence Intervals',
            summary:
              'Understand what p < 0.05 actually tells you — and what it does NOT prove.',
            durationMinutes: 35,
            content: `1. Practical vs Statistical Significance
A huge 500,000-user sample can produce p < 0.01 for a tiny 0.05% lift that isn't worth engineering maintenance. Always inspect Confidence Intervals to see both the uncertainty range and real business effect size.`,
            resources: [
              { label: 'Evan Miller: A/B Testing Sample Size & Pitfalls', url: 'https://www.evanmiller.org/how-not-to-run-an-ab-test.html', type: 'Link' },
            ],
            quiz: {
              title: 'Experimentation Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why is stopping an A/B test early the first moment p drops below 0.05 ("peeking") flawed?',
                  options: [
                    'Repeated significance checks inflate false-positive rates far above the nominal 5% threshold',
                    'It improves test accuracy',
                    'Random noise disappears after 10 clicks',
                    'Confidence intervals become zero',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Always pre-commit sample sizes (or use sequential testing adjustments) before declaring winners.',
                },
              ],
            },
          },
          {
            title: 'Correlation, Causation & Observational Study Limits',
            summary:
              'Separate correlated observations from causal recommendations cleanly.',
            durationMinutes: 30,
            content: `1. Honest Decision Reporting
When analyzing observational history rather than randomized A/B tests, explicitly flag confounders (e.g., power users adopt feature X AND spend more) so stakeholders never mistake correlation for guaranteed causal ROI.`,
            resources: [
              { label: 'Think Stats Free Book (Allen Downey)', url: 'https://greenteapress.com/wp/think-stats-2e/', type: 'Link' },
            ],
            quiz: {
              title: 'Causal Thinking Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'When users who enable Notifications retain 2x better in historical data, what must an analyst check before claiming notifications cause 2x retention?',
                  options: [
                    'Selection bias / confounding (already highly motivated users are more likely to enable notifications)',
                    'Font family of dashboard titles',
                    'Server RAM speed',
                    'CSV delimiter type',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Observational correlation often captures user intent unless tested via randomized rollout.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Visual Storytelling, KPI Design & Stakeholder Memos',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Choose distortion-free charts, define unambiguous KPI formulas, and write crisp executive recommendations.',
        outcomes: [
          'Pick optimal chart types cleanly (line, bar, scatter, distribution)',
          'Write concise insight-first analytical recommendations',
        ],
        lessons: [
          {
            title: 'Choosing Charts & Avoiding Visual Distortion',
            summary:
              'Communicate findings clearly without truncated-zero bar charts or cluttered 3D pie slices.',
            durationMinutes: 30,
            content: `1. Visual Clarity Rules
- Bar charts MUST start at a zero baseline (bar length encodes value).
- Use line charts for continuous time trends, horizontal bars for ranked categories, and scatter plots for relationships.
- Avoid pie charts with >4–5 slices and skip decorative chart junk.`,
            resources: [
              { label: 'Data Visualization Catalogue', url: 'https://datavizcatalogue.com/', type: 'Link' },
            ],
            quiz: {
              title: 'Data Visualization Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why must bar charts start their numeric value axis at 0?',
                  options: [
                    'Truncating the axis visually exaggerates minor differences because viewers judge bar proportions by length',
                    'Excel forbids negative values',
                    'Line charts never start at zero',
                    'Axes cannot show percentages',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Preserving a zero baseline keeps visual bar proportions truthful.',
                },
              ],
            },
          },
          {
            title: 'KPI Trees & Executive Decision Memos',
            summary:
              'Turn SQL/notebook metrics into clear one-page action memos for leadership.',
            durationMinutes: 30,
            content: `1. Bottom-Line Up Front (BLUF)
Start executive summaries with: Key Finding, Quantified Impact, Recommended Action, and Limitations/Next Check. Link every metric cleanly to North Star drivers (Acquisition x Activation x Retention).`,
            resources: [
              { label: 'Recharts Documentation', url: 'https://recharts.org/en-US/', type: 'Link' },
            ],
            quiz: {
              title: 'KPI Storytelling Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What defines a "vanity metric" vs an actionable KPI?',
                  options: [
                    'Vanity metrics (cumulative total signups ever) always go up without guiding concrete product decisions or highlighting churn',
                    'Actionable KPIs cannot be measured monthly',
                    'KPIs never track conversion rates',
                    'Vanity metrics use SQL CTEs',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Actionable KPIs (weekly retention, conversion rate, cohort activation) respond clearly to team improvements.',
                },
              ],
            },
          },
        ],
      },
    ],
  },

  {
    code: 'EDS-DB-101',
    title: 'Database Management, SQL & NoSQL Architecture',
    category: 'Database Management',
    level: 'Intermediate',
    estimatedHours: 40,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomains: ['Database Management', 'Database', 'Databases', 'DBA', 'SQL', 'MongoDB'],
    description:
      'Master relational normalization (PostgreSQL/MySQL) and document modeling (MongoDB), B-tree & compound indexing, ACID transactions, query tuning, backups, and security.',
    objectives: [
      'Normalize relational schemas through 3NF and design scalable MongoDB document schemas',
      'Interpret EXPLAIN query plans and build selective single & compound indexes cleanly',
      'Implement safe ACID transactions, schema migrations, backups, and restore drills',
      'Secure databases with least-privilege roles, TLS encryption, and firewall rules',
    ],
    taskBlueprints: [
      {
        title: 'Task 1: Normalized Relational Schema & Migration Scripts',
        weekLabel: 'Weeks 1 – 4 Milestone',
        description:
          'Design an inventory/LMS SQL schema in 3NF with foreign keys, check constraints, and reversible migrations.',
        instructions:
          '1. Enforce NOT NULL, UNIQUE, and ON DELETE rules thoughtfully.\n2. Provide clean seed and rollback SQL scripts.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 25,
        evaluationCriteria: [
          'Zero transitive redundancies',
          'Strict referential constraints',
          'Clean migration scripts',
        ],
      },
      {
        title: 'Task 2: Query Tuning & Compound Indexing Benchmark',
        weekLabel: 'Weeks 5 – 10 Milestone',
        description:
          'Profile slow SQL/MongoDB queries using EXPLAIN, design ESR/selective compound indexes, and measure before/after latency.',
        instructions:
          '1. Seed >=50,000 realistic synthetic rows locally.\n2. Document scan count and execution milliseconds before vs after indexing.',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 60,
        evaluationCriteria: [
          'Verified reduction from COLLSCAN/Seq Scan to IXSCAN',
          'Correct ESR key ordering',
          'Quantified benchmark proof',
        ],
      },
      {
        title: 'Task 3: High-Availability Backup, Security & Database Capstone',
        weekLabel: 'Weeks 11 – 16 Capstone',
        description:
          'Deliver a documented backup/restore runbook, RBAC database roles, TLS connection verification, and transactional app workflow.',
        instructions:
          '1. Test backup dump & restore into a fresh test DB.\n2. Enforce dedicated app user permissions (never root/admin in app URI).',
        priority: 'Critical',
        maxMarks: 100,
        dueOffsetPercent: 90,
        evaluationCriteria: [
          'Tested restore drill',
          'Scoped least-privilege DB credentials',
          'Clean transaction isolation handling',
        ],
      },
    ],
    modules: [
      {
        title: 'Relational Schema Design, Normalization & Constraints',
        weekLabel: 'Weeks 1 – 4',
        description:
          'Model entities cleanly with 1NF–3NF normalization, foreign keys, and database-enforced invariants.',
        outcomes: [
          'Eliminate update and deletion anomalies via normalization',
          'Protect data integrity directly inside SQL constraints',
        ],
        lessons: [
          {
            title: 'Normalization (1NF–3NF) & Referential Integrity Constraints',
            summary:
              'Prevent duplicated, contradicting records using normalized tables and strict constraints.',
            durationMinutes: 35,
            content: `1. Normal Forms in Practical Terms
- 1NF: Atomic columns (no comma-separated lists stored in one string column).
- 2NF/3NF: Non-key attributes depend on the whole primary key and nothing but the key. Store customer_email once on customers, not copied into every order row.

2. Database Guardrails
Enforce NOT NULL, CHECK (amount >= 0), UNIQUE, and FOREIGN KEY constraints at the DB layer so application bugs can never insert orphan rows.`,
            resources: [
              { label: 'PostgreSQL Constraints Documentation', url: 'https://www.postgresql.org/docs/current/ddl-constraints.html', type: 'Link' },
            ],
            quiz: {
              title: 'Relational Normalization Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should comma-separated tag lists like "React,Node,SQL" be avoided inside relational columns?',
                  options: [
                    'Violates 1NF, prevents clean indexing/foreign keys, and breaks reliable SQL joins and filtering',
                    'SQL forbids strings longer than 10 characters',
                    'Commas cause TLS handshakes to fail',
                    'Databases cannot sort strings alphabetically',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Junction tables or native indexed arrays keep relational queries fast and consistent.',
                },
              ],
            },
          },
          {
            title: 'MongoDB Document Design: Embedding vs Referencing',
            summary:
              'Design flexible document collections without unbounded array bloat or broken consistency.',
            durationMinutes: 35,
            content: `1. Practical MongoDB Rules
- Embed tightly coupled, bounded sub-items read together (e.g., quiz questions inside a lesson, shipping address on an order snapshot).
- Reference unbounded or many-to-many entities (Interns, Courses, Submissions, AuditLogs) in separate indexed collections so documents stay well under MongoDB's 16MB limit.`,
            resources: [
              { label: 'MongoDB Schema Design Patterns', url: 'https://www.mongodb.com/docs/manual/data-modeling/', type: 'Link' },
            ],
            quiz: {
              title: 'Document Modeling Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should an audit log or user comment feed with potentially millions of items use referencing instead of an embedded array inside the User document?',
                  options: [
                    'Unbounded embedded arrays bloat documents toward MongoDB’s 16MB limit and cause expensive document moves/rewrites',
                    'MongoDB arrays allow at most 5 items',
                    'Separate collections cannot be indexed',
                    'Embedding disables ObjectIds',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Separate collections scale cleanly with pagination and targeted indexes.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Indexing Internals & Query Performance Tuning',
        weekLabel: 'Weeks 5 – 8',
        description:
          'Read EXPLAIN execution plans cleanly and build high-selectivity single and compound indexes.',
        outcomes: [
          'Apply the ESR (Equality, Sort, Range) rule in compound indexes',
          'Balance read speedup against write amplification',
        ],
        lessons: [
          {
            title: 'B-Tree Indexes, Compound Key Order & Query Execution Plans',
            summary:
              'Understand why index column order decides whether queries scan 10 rows or 10 million rows.',
            durationMinutes: 40,
            content: `1. Left-to-Right Prefix & ESR Rule
Compound indexes on (A, B, C) speed up queries filtering A or (A, B), NOT B alone! In MongoDB, order keys by Equality fields first, Sort fields next, and Range fields last (ESR).

2. Index Trade-offs
Every extra index accelerates reads while slowing down INSERT/UPDATE/DELETE because B-Trees must be updated too.`,
            resources: [
              { label: 'Use The Index, Luke! SQL Tuning Guide', url: 'https://use-the-index-luke.com/', type: 'Link' },
              { label: 'MongoDB ESR Rule Documentation', url: 'https://www.mongodb.com/docs/manual/tutorial/equality-sort-range-rule/', type: 'Document' },
            ],
            quiz: {
              title: 'Database Indexing Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why does adding too many indexes degrade write-heavy application performance?',
                  options: [
                    'Every INSERT, UPDATE, or DELETE on indexed fields must also update each affected B-Tree index structure',
                    'Indexes delete primary keys',
                    'Databases forbid more than 1 index',
                    'Indexes disable backups',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Indexes accelerate reads at the cost of extra disk space and write maintenance overhead.',
                },
              ],
            },
          },
          {
            title: 'Reading EXPLAIN Plans & Eliminating Slow Scans',
            summary:
              'Spot full table scans (Seq Scan / COLLSCAN) and unindexed in-memory sorts before production slowdowns hit.',
            durationMinutes: 30,
            content: `1. What to Look For in EXPLAIN ANALYZE / .explain("executionStats")
Compare totalDocsExamined vs nReturned. Examining 50,000 documents to return 10 indicates a missing or non-selective index! Watch for costly blocking in-memory sorts as well.`,
            resources: [
              { label: 'PostgreSQL Using EXPLAIN', url: 'https://www.postgresql.org/docs/current/using-explain.html', type: 'Link' },
            ],
            quiz: {
              title: 'Query Plan Analysis Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'In MongoDB executionStats, what does "totalDocsExamined: 100000, nReturned: 5" indicate?',
                  options: [
                    'A poorly indexed scan examining 100k documents just to return 5 matches',
                    'Optimal index selectivity',
                    'A read-only replica lag',
                    'Invalid JSON syntax',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Ideally totalDocsExamined matches nReturned closely via a selective index scan.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Transactions, Concurrency & Safe Schema Evolution',
        weekLabel: 'Weeks 9 – 12',
        description:
          'Prevent race conditions with ACID transactions, optimistic/pessimistic locks, and expand-and-contract migrations.',
        outcomes: [
          'Protect balances/counters from concurrent lost-update bugs',
          'Roll out non-breaking zero-downtime schema changes',
        ],
        lessons: [
          {
            title: 'ACID Properties, Isolation Levels & Race Conditions',
            summary:
              'Understand Atomicity, Consistency, Isolation, Durability and prevent double-spending/race bugs.',
            durationMinutes: 35,
            content: `1. Lost Updates Under Concurrency
Never read a balance in Node.js (const bal = row.bal - 100) and write it back non-atomically. Use atomic SQL/MongoDB updates ($inc) or SERIALIZABLE/locking transactions so concurrent requests serialize safely.`,
            resources: [
              { label: 'PostgreSQL Transaction Isolation Docs', url: 'https://www.postgresql.org/docs/current/transaction-iso.html', type: 'Link' },
            ],
            quiz: {
              title: 'Transactions & Concurrency Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Which ACID property guarantees that if step 2 of a multi-table transfer fails, step 1 is completely rolled back?',
                  options: ['Atomicity', 'Isolation', 'Durability', 'Denormalization'],
                  correctOptionIndex: 0,
                  explanation: 'Atomicity ensures a transaction completes all-or-nothing.',
                },
              ],
            },
          },
          {
            title: 'Zero-Downtime Schema Migrations (Expand & Contract)',
            summary:
              'Evolve production schemas safely without crashing running application instances.',
            durationMinutes: 30,
            content: `1. Safe Three-Phase Changes
Instead of renaming a live column directly while old code is still querying it:
1) Expand: Add new column, backfill, and dual-write.
2) Migrate code to read/write new column.
3) Contract: Drop legacy column in a subsequent deploy.`,
            resources: [
              { label: 'Prisma / Expand & Contract Pattern Guide', url: 'https://www.prisma.io/dataguide/types/relational/expand-and-contract-pattern', type: 'Link' },
            ],
            quiz: {
              title: 'Schema Migration Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why does the Expand-and-Contract pattern prevent outages during rolling deployments?',
                  options: [
                    'Older running app containers and newer deployed containers both work cleanly while both old and new columns coexist temporarily',
                    'It deletes all historical rows automatically',
                    'It skips database migrations',
                    'It converts SQL into MongoDB',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Backward-compatible additive migrations avoid breaking in-flight rolling code.',
                },
              ],
            },
          },
        ],
      },
      {
        title: 'Database Security, Connection Pooling & Backup Drills',
        weekLabel: 'Weeks 13 – 16',
        description:
          'Lock down managed databases properly with TLS, firewall allowlists, connection pools, and tested restore procedures.',
        outcomes: [
          'Configure scoped app credentials, TLS, and pool limits safely',
          'Validate backups via real periodic restore tests',
        ],
        lessons: [
          {
            title: 'Connection Pooling, TLS & Database Access Control',
            summary:
              'Secure production MongoDB/PostgreSQL clusters and prevent connection pool exhaustion.',
            durationMinutes: 35,
            content: `1. Defense in Depth for Databases
- Require TLS/SSL transport encryption on every connection string.
- Restrict firewall trusted sources strictly (never 0.0.0.0/0 blindly without strong IAM/VPC controls).
- Provision dedicated app roles scoped only to needed databases/collections rather than root admin.`,
            resources: [
              { label: 'MongoDB Security Checklist', url: 'https://www.mongodb.com/docs/manual/administration/security-checklist/', type: 'Link' },
            ],
            quiz: {
              title: 'Database Security Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'Why should an application server connect with a dedicated database user scoped strictly to its own app database rather than root/admin?',
                  options: [
                    'Limits blast radius so an app-tier compromise cannot drop or read unrelated company databases',
                    'Root accounts cannot execute SELECT queries',
                    'Scoped users skip TLS encryption',
                    'Dedicated users require zero password',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'Least-privilege database roles isolate applications cleanly on shared clusters.',
                },
              ],
            },
          },
          {
            title: 'Backup Automation, Retention & Tested Restore Drills',
            summary:
              'An untested backup is not a backup — practice verified point-in-time recovery.',
            durationMinutes: 25,
            content: `1. Measuring RPO & RTO
- RPO (Recovery Point Objective): Maximum acceptable data loss window (drives snapshot/oplog frequency).
- RTO (Recovery Time Objective): Maximum acceptable recovery downtime.
Schedule regular automated restore drills into isolated staging DBs to confirm backups actually restore cleanly.`,
            resources: [
              { label: 'PostgreSQL Backup & Restore Docs', url: 'https://www.postgresql.org/docs/current/backup.html', type: 'Link' },
            ],
            quiz: {
              title: 'Backup & Recovery Quiz',
              passingScore: 70,
              questions: [
                {
                  question: 'What does RPO (Recovery Point Objective) define in database disaster recovery?',
                  options: [
                    'The maximum acceptable amount of recent data loss measured in time (e.g. 5 minutes vs 24 hours)',
                    'The physical disk size of server RAM',
                    'The number of SQL views',
                    'Maximum password length',
                  ],
                  correctOptionIndex: 0,
                  explanation: 'RPO determines how frequently incremental backups or WAL/oplog archives must run.',
                },
              ],
            },
          },
        ],
      },
    ],
  },
];
