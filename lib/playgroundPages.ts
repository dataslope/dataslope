/**
 * The words each playground's page is found by and described with: its title
 * and description in search results, and its "About this playground" dialog.
 *
 * A playground is client-only, so without these its HTML held a heading and
 * nothing else. Everything here is a claim about the playground, so check it
 * against the adapter (`app/_components/runtime/<id>.tsx`) before changing it.
 * `__tests__/playgroundPages.test.ts` checks versions, packages and links.
 */
import { BASH_ABOUT } from "@/app/_components/bash/bashAbout";

export interface PlaygroundPage {
  /** Search title, without the brand. */
  title: string;
  /** Search description, 160 characters or fewer. */
  description: string;
  /** Opens the About dialog. */
  intro: string;
  /** What it can do, and what it cannot. */
  notes: string[];
  /** Matching courses, by slug under `content/courses`. */
  courses: string[];
  /** `lang` filter on `/challenges`, when there are challenges for it. */
  challenges?: string;
}

const SAVED =
  "Your work is kept in this browser between visits. Sign in to back it up to your account.";
const SQL_TOOLS =
  "Edit rows in the results, change a table's structure, draw an ER diagram, and look back through your query history.";
const STDIN = "To give a program input, add a file called stdin.txt to the workspace.";

export const PLAYGROUND_PAGES: Record<string, PlaygroundPage> = {
  python: {
    title: "Online Python Playground: Run Python in Your Browser",
    description:
      "Write and run Python online for free, with NumPy, pandas, Matplotlib and scikit-learn ready to import. Nothing to install, no sign-up.",
    intro:
      "Write Python and run it here in the tab. The interpreter is Pyodide, which is CPython compiled to WebAssembly, so there is nothing to install.",
    notes: [
      "NumPy, pandas, Matplotlib, Seaborn, Plotly, scikit-learn, SciPy and statsmodels are ready to import.",
      "DataFrames show as tables, and charts show with the output.",
      "A workspace can hold several files that import each other, and data files you upload.",
      SAVED,
    ],
    courses: ["python-basics", "data-analysis-python-pandas", "machine-learning-scikit-learn"],
    challenges: "python",
  },
  r: {
    title: "Online R Playground: Run R in Your Browser",
    description:
      "Write and run R online for free, with ggplot2, dplyr and the tidyverse. Plots and data frames show as you go. Nothing to install, no sign-up.",
    intro:
      "Write R and run it here in the tab. It runs on WebR, which is R compiled to WebAssembly, so there is nothing to install.",
    notes: [
      "Load ggplot2, dplyr, tidyr, data.table and other packages with library(). They download the first time you use them.",
      "Plots show with the output, in the order you draw them.",
      "Read a CSV from a URL or from a file you upload.",
      SAVED,
    ],
    courses: ["practical-r-for-beginners", "mastering-ggplot2"],
  },
  javascript: {
    title: "Online JavaScript Playground: Run JS and Node.js Code",
    description:
      "Run JavaScript online for free, with Node.js modules like fs and path, several files, and top-level await. Nothing to install, no sign-up.",
    intro:
      "Write JavaScript and run it here in the tab, with the console output beside your code.",
    notes: [
      "Node.js modules such as fs, path and crypto work here, through both import and require().",
      "Top-level await and fetch work, and a workspace can hold several files.",
      "There is no page to draw on. For HTML and the DOM, use the HTML playground.",
      SAVED,
    ],
    courses: ["beginners-javascript"],
    challenges: "javascript",
  },
  typescript: {
    title: "Online TypeScript Playground: Check and Run TypeScript",
    description:
      "Write TypeScript online for free. The official compiler checks your types, then your code runs in the browser. Nothing to install, no sign-up.",
    intro:
      "Write TypeScript, have it checked by the official compiler, and run it, all here in the tab.",
    notes: [
      "Type errors show with their file, line and error code, as tsc reports them. Checks run in strict mode.",
      "Node.js modules such as fs, path and crypto work, and so does top-level await.",
      "A workspace can hold several files that import each other.",
      SAVED,
    ],
    courses: ["typescript-from-scratch", "functional-programming-typescript"],
  },
  web: {
    title: "Online HTML, CSS and JavaScript Playground",
    description:
      "Build a web page online for free, with HTML, CSS and JavaScript in separate tabs, a live preview and a console. Nothing to install, no sign-up.",
    intro:
      "Write HTML, CSS and JavaScript in three tabs and see the page they make, with its console output below.",
    notes: [
      "Your stylesheet and script apply on their own. You do not have to link them.",
      "The examples cover layout, forms, the DOM, canvas and Tailwind CSS.",
      "The preview is isolated from the rest of the site, so cookies are unavailable, and localStorage resets with each run.",
      SAVED,
    ],
    courses: ["intro-web-development", "modern-css-layout"],
  },
  react: {
    title: "Online React Playground with Live Preview",
    description:
      "Write React components in TypeScript online for free and see them render as you work. Bundled in your browser. Nothing to install, no sign-up.",
    intro:
      "Write React components in TypeScript and see them render, with no project to set up. Your code is bundled here in the tab.",
    notes: [
      "A workspace can hold several components and stylesheets that import each other.",
      "Import npm packages such as zustand, motion and dayjs by name.",
      "Types are checked too, and errors name the line they came from.",
      SAVED,
    ],
    courses: ["react-from-the-ground-up"],
  },
  php: {
    title: "Online PHP Playground: Run PHP in Your Browser",
    description:
      "Write and run PHP 8.4 online for free, with several files and no server to set up. Nothing to install, no sign-up.",
    intro:
      "Write PHP 8.4 and run it here in the tab. PHP is compiled to WebAssembly, so there is no server to set up.",
    notes: [
      "A workspace can hold several files that include each other.",
      "The standard library is here, with json, pcre, ctype and SPL. The mbstring, curl and intl extensions are not, and there is no database.",
      "This is a 32-bit build, so the largest integer is 2147483647.",
      SAVED,
    ],
    courses: [],
  },
  c: {
    title: "Online C Compiler and Playground",
    description:
      "Compile and run C online for free with clang, in your browser. Several files, standard input and compiler warnings. Nothing to install, no sign-up.",
    intro:
      "Write C and compile it here in the tab. The compiler is clang, itself compiled to WebAssembly, so there is no toolchain to install.",
    notes: [
      "Programs build as C17, and compiler errors and warnings point at your own files and lines.",
      STDIN,
      "A memory error does not crash the program here. A null pointer reads zero and carries on, so read the warnings.",
      SAVED,
    ],
    courses: ["c-programming-for-beginners", "systems-programming-c"],
  },
  cpp: {
    title: "Online C++ Compiler and Playground",
    description:
      "Compile and run C++20 online for free with clang, in your browser. Several files, standard input and the STL. Nothing to install, no sign-up.",
    intro:
      "Write C++ and compile it here in the tab. The compiler is clang, itself compiled to WebAssembly, so there is no toolchain to install.",
    notes: [
      "Programs build as C++20, with the standard library's containers, algorithms and smart pointers.",
      STDIN,
      "Exceptions are switched off, so code with try, throw or catch does not compile.",
      SAVED,
    ],
    courses: ["from-zero-to-cpp", "mastering-dsa-cpp"],
  },
  java: {
    title: "Online Java Compiler and Playground",
    description:
      "Compile and run Java online for free with javac, in your browser. Several classes, standard input and the collections library. No sign-up.",
    intro:
      "Write Java, compile it with javac and run it, all here in the tab, with no JDK to install.",
    notes: [
      "This is Java 8, so lambdas, streams and Optional work, and later additions such as records and var do not.",
      STDIN,
      "A workspace can hold several classes in their own files.",
      SAVED,
    ],
    courses: [
      "java-programming-for-beginners",
      "oop-blueprint-java",
      "java-collections-and-generics-deep-dive",
    ],
  },
  csharp: {
    title: "Online C# Compiler and Playground",
    description:
      "Compile and run C# online for free with Roslyn and .NET, in your browser. LINQ, records and async. Nothing to install, no sign-up.",
    intro:
      "Write C# and run it here in the tab. Roslyn compiles it and the .NET runtime runs it, both in WebAssembly, so there is no SDK to install.",
    notes: [
      "Use top-level statements or a Main method, including an async one.",
      "LINQ, collections, regular expressions and System.Text.Json are available.",
      STDIN,
      SAVED,
    ],
    courses: ["intro-modern-csharp", "csharp-linq-functional"],
  },
  postgres: {
    title: "Online PostgreSQL Playground: Run Postgres Queries",
    description:
      "Practice PostgreSQL online for free with sample databases, or import CSV, JSON and Parquet files. A real Postgres in your browser, no sign-up.",
    intro:
      "Run SQL against a real PostgreSQL that lives in this tab. It is PGlite, which is Postgres compiled to WebAssembly, so there is no server to set up.",
    notes: [
      "Start from a sample database (the Chinook music store, Northwind or credit card transactions) or from an empty one.",
      "Import CSV, JSON and Parquet files as tables.",
      SQL_TOOLS,
      SAVED,
    ],
    courses: ["intro-sql-postgres", "database-design-postgresql"],
    challenges: "postgres",
  },
  sqlite: {
    title: "Online SQLite Playground: Run SQLite Queries",
    description:
      "Practice SQL with SQLite online for free, using sample databases or your own files. Runs in your browser, nothing to install, no sign-up.",
    intro:
      "Run SQL against SQLite here in the tab. It is the official SQLite build for WebAssembly, so there is nothing to install.",
    notes: [
      "Start from a sample database (the Chinook music store, Northwind or credit card transactions) or from an empty one.",
      "Import CSV, JSON and Parquet files as tables, or open a SQLite database or SQL dump.",
      SQL_TOOLS,
      SAVED,
    ],
    courses: ["sqlite-for-beginners"],
  },
  duckdb: {
    title: "Online DuckDB Playground: Query CSV, JSON and Parquet",
    description:
      "Run DuckDB online for free and query CSV, JSON and Parquet files with SQL, all in your browser. Sample datasets included, no sign-up.",
    intro:
      "Run analytical SQL with DuckDB here in the tab. It is DuckDB compiled to WebAssembly, so your files are queried on your own machine.",
    notes: [
      "Add CSV, JSON and Parquet files and query them by name, or import them as tables.",
      "Sample datasets cover online orders, analytics events and loans.",
      SQL_TOOLS,
      SAVED,
    ],
    courses: ["sql-analytics-duckdb"],
  },
  git: {
    title: "Online Git Playground: Practice Git in Your Browser",
    description:
      "Practice Git online for free in a real shell, and watch the working tree, the index and the commit graph change with every command. No sign-up.",
    intro:
      "Type Git commands into a shell in this tab and watch what each one does to your files, the staging area and the history.",
    notes: [
      "Start from an empty folder, a repository with branches, or a merge conflict that is about to happen.",
      "Undo takes back your last command, so you can try things that would be risky in a real project.",
      "The repository lives in memory. It cannot push to or clone from a real remote, and it is not saved to your account.",
    ],
    courses: ["working-with-coding-agents"],
  },
  bash: {
    title: "Online Bash Terminal: Practice the Command Line",
    description:
      "A Bash terminal in your browser, free and with nothing to install. Practice grep, sed, awk, pipes and scripts on sample files. No sign-up.",
    intro:
      "Bash 5.1, running in this tab with its own files. Nothing you type can touch your computer, so it is a safe place to learn the command line.",
    notes: BASH_ABOUT.notes,
    courses: ["working-with-coding-agents"],
  },
};
