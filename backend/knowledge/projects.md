# Featured technical projects

## Aura — AI Video Assistant

Live demo: https://aura-six-ochre.vercel.app/
Repository: https://github.com/chirag079/Aura

- Built and deployed an AI-powered video assistant using agentic traditional RAG for contextual information retrieval and question answering over video content.
- Implemented an agentic retrieval pipeline to orchestrate information retrieval and LLM-driven response generation across video-based queries.
- Developed a React frontend and integrated the AI pipeline through a FastAPI backend, enabling communication between application and AI services.
- Integrated Supabase for cloud database capabilities and deployed the frontend on Vercel and backend on Render using containerized deployment.
- The inspected implementation includes recording ingestion, transcription, summaries, action-item extraction, key decisions, open questions, and transcript-grounded chat. The chat retriever uses lightweight lexical TF-IDF/BM25-style retrieval in the deployed API implementation.

Technology: React, TypeScript, FastAPI, Supabase, Groq, RAG, Docker, Render, Vercel.

## Draftwise — Multi-Agent LinkedIn Post Generator

Live demo: https://draftwise-agent.streamlit.app/
Repository: https://github.com/chirag079/Draftwise

- Built and deployed a multi-agent AI application using LangGraph and ReAct architecture to automate LinkedIn post generation and iterative content refinement.
- Designed an agentic feedback pipeline to generate, review, and improve posts through coordinated agent interactions.
- Integrated LLM-powered reasoning and structured outputs to support context-aware content generation and feedback-driven refinement.
- Developed an interactive Streamlit interface to orchestrate agent workflows and expose the generation and review pipeline to end users.
- The inspected implementation includes a writer node, reviewer node, conditional approval/rejection routing, bounded revision attempts, and optional Tavily research when configured.

Technology: Python, LangGraph, LangChain, Streamlit, Groq, Tavily, ReAct.
