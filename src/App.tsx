import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, Bot, Braces, Check, ChevronDown, Command, Database, ExternalLink, FileText, Github, Layers3, Linkedin, Menu, Network, Search, Send, Workflow, X } from 'lucide-react';

type Project = {
  id: string; number: string; name: string; category: string; summary: string;
  stack: string[]; github: string; live: string; role: string; overview: string;
  capabilities: string[]; architecture: string[]; accent: 'blue' | 'slate';
};

const projects: Project[] = [
  {
    id:'aura', number:'01', name:'Aura', category:'VIDEO INTELLIGENCE / RAG',
    summary:'Turn long-form video and meeting recordings into structured, searchable knowledge.',
    stack:['React','TypeScript','FastAPI','Supabase','Groq','RAG'],
    github:'https://github.com/chirag079/Aura', live:'https://aura-six-ochre.vercel.app/',
    role:'End-to-end product engineering',
    overview:'Aura accepts a YouTube URL or uploaded recording, processes the audio, and returns a structured analysis: a transcript, summary, action items, key decisions and open questions. Each analysis can be queried through a transcript-grounded chat interface.',
    capabilities:['YouTube URL and file-upload ingestion','Audio processing and transcription','LLM-generated summaries and structured meeting outputs','Transcript question-answering with lexical TF-IDF / BM25-style retrieval','Authenticated user workflows with Supabase','FastAPI service deployed separately from the React application'],
    architecture:['React + TypeScript client','FastAPI analysis API','Audio processing and transcription pipeline','LLM extraction: summary, actions, decisions, questions','Transcript chunking + lexical retrieval','Groq-powered grounded response'],
    accent:'blue'
  },
  {
    id:'draftwise', number:'02', name:'Draftwise', category:'AGENTIC WORKFLOW / CONTENT SYSTEM',
    summary:'A LinkedIn writing workflow where a writer agent and reviewer agent iterate toward a publish-ready post.',
    stack:['Python','Streamlit','LangGraph','LangChain','Groq','Tavily'],
    github:'https://github.com/chirag079/Draftwise', live:'https://draftwise-agent.streamlit.app/',
    role:'Agent workflow design and implementation',
    overview:'Draftwise turns a topic into a LinkedIn post and runs it through a reviewer loop. The writer produces a draft; a reviewer checks it against explicit quality criteria. Rejected drafts return to the writer with feedback, up to a configurable attempt limit. Optional Tavily search supplies current context when enabled and configured.',
    capabilities:['Writer and reviewer roles in a LangGraph state machine','Explicit approval / rejection routing','Feedback-driven revision loop with bounded attempts','Optional Tavily web research','Groq model integration with API-key rotation on rate limits','Streamlit interface for generating and reviewing drafts'],
    architecture:['Topic + tone input','Writer node generates draft','Draft extraction node','Reviewer node evaluates quality criteria','Conditional route: approved → end; rejected → writer','Optional Tavily tool route for fresh context'],
    accent:'slate'
  }
];

const nav = [{id:'work',label:'Work'},{id:'systems',label:'Systems'},{id:'about',label:'About'}];

function ArchitectureStrip({items,compact=false}:{items:string[];compact?:boolean}) {
  return <div className={compact?'arch-strip compact':'arch-strip'}>
    {items.map((item,i)=><div className="arch-node-wrap" key={item}>
      <div className="arch-node"><span className="arch-index">{String(i+1).padStart(2,'0')}</span><span>{item}</span></div>
      {i<items.length-1 && <ArrowRight className="arch-arrow" size={14}/>}
    </div>)}
  </div>;
}

function AuraVisual() {
  return <div className="product-visual aura-visual">
    <div className="pv-top"><span className="window-dots"><i/><i/><i/></span><span>AURA / ANALYSIS WORKSPACE</span><span className="pv-status">PROCESS COMPLETE</span></div>
    <div className="aura-preview-grid">
      <div className="aura-preview-sidebar"><div className="mini-brand"><AudioLines size={15}/> aura.</div><div className="mini-nav active">Overview</div><div className="mini-nav">Recordings</div><div className="mini-nav">Action items</div><div className="mini-nav">Search</div><div className="mini-user">Personal workspace</div></div>
      <div className="aura-preview-main">
        <div className="aura-preview-heading"><div><small>MEETING INTELLIGENCE</small><strong>Your conversations.<br/>Your next move.</strong></div><span className="mini-button">＋ New analysis</span></div>
        <div className="aura-stat-row"><div><small>TRANSCRIPT</small><b>Ready</b></div><div><small>SUMMARY</small><b>Generated</b></div><div><small>ACTION ITEMS</small><b>Extracted</b></div></div>
        <div className="aura-result"><small>MEETING SUMMARY</small><div className="summary-line long"/><div className="summary-line"/><div className="summary-line short"/><div className="result-foot"><span>Key decisions</span><span>Open questions</span><span>Ask recording ↗</span></div></div>
      </div>
    </div>
  </div>;
}

function DraftwiseVisual() {
  return <div className="product-visual draft-visual">
    <div className="pv-top"><span className="window-dots"><i/><i/><i/></span><span>DRAFTWISE / WRITER–REVIEWER LOOP</span><span className="pv-status">LANGGRAPH</span></div>
    <div className="draft-preview">
      <div className="draft-flow"><div className="flow-pill">TOPIC</div><span>↓</span><div className="flow-box writer"><b>WRITER</b><small>Generate draft</small></div><span>↓</span><div className="flow-box reviewer"><b>REVIEWER</b><small>Evaluate criteria</small></div><div className="flow-branches"><div><span className="approved">APPROVED</span><b>Publish-ready</b></div><div><span className="rejected">REJECTED</span><b>Feedback → revise</b></div></div></div>
      <div className="draft-copy"><small>GENERATED POST / ITERATION 02</small><strong>Good writing is rarely the first draft.</strong><div className="copy-line"/><div className="copy-line"/><div className="copy-line"/><div className="copy-line short"/><div className="review-note"><Check size={13}/> Review passed against defined criteria</div></div>
    </div>
  </div>;
}

function ProjectDetail({project,onBack}:{project:Project;onBack:()=>void}) {
  const isAura=project.id==='aura';
  return <div className="detail-page">
    <button className="back-link" onClick={onBack}><ArrowLeft size={15}/> Back to selected work</button>
    <div className="detail-kicker">{project.number} / {project.category}</div>
    <div className="detail-title-row"><div><h1>{project.name}<span className="blue-period">.</span></h1><p>{project.summary}</p></div><a className="outline-link" href={project.live} target="_blank" rel="noreferrer">Live product <ExternalLink size={14}/></a></div>
    {isAura?<AuraVisual/>:<DraftwiseVisual/>}
    <div className="detail-meta"><div><small>MY ROLE</small><b>{project.role}</b></div><div><small>REPOSITORY</small><a href={project.github} target="_blank" rel="noreferrer">Source code ↗</a></div><div><small>DEPLOYMENT</small><a href={project.live} target="_blank" rel="noreferrer">Open live app ↗</a></div></div>
    <div className="detail-columns"><section><div className="section-label">01 / CONTEXT</div><h2>What it does</h2><p>{project.overview}</p><div className="section-label section-label-gap">02 / CAPABILITIES</div><h2>Implemented capabilities</h2><ul className="detail-list">{project.capabilities.map(x=><li key={x}>{x}</li>)}</ul></section>
    <aside><div className="section-label">SYSTEM BREAKDOWN</div><h3>Architecture</h3><div className="detail-architecture">{project.architecture.map((x,i)=><div className="detail-arch-item" key={x}><span>{String(i+1).padStart(2,'0')}</span><b>{x}</b></div>)}</div><div className="section-label section-label-gap">TECHNOLOGY</div><div className="detail-tags">{project.stack.map(x=><span key={x}>{x}</span>)}</div></aside></div>
    <div className="detail-bottom"><span>PROJECT {project.number} / END</span><a href={project.github} target="_blank" rel="noreferrer">Explore source on GitHub <ArrowUpRight size={15}/></a></div>
  </div>;
}

type AssistantSource = { title: string; source: string; chunk: number };

function Assistant({onClose}:{onClose:()=>void}) {
  const [input,setInput]=useState('');
  const [messages,setMessages]=useState<{role:'user'|'assistant';text:string;sources?:AssistantSource[]}[]>([]);
  const [loading,setLoading]=useState(false);\n  const [loadingStatus,setLoadingStatus]=useState('');
  const [error,setError]=useState('');
  const prompts=[
    'Tell me about your Forward Deployed Engineer internship.',
    'What measurable impact did you deliver at UnifyApps?',
    'Explain the RAG architecture behind Aura.',
    'How does Draftwise use LangGraph?'
  ];
  const apiBase=((import.meta as ImportMeta & {env:Record<string,string|undefined>}).env.VITE_API_URL||'').replace(/[/]$/,'');
  const send=async(value=input)=>{
    const q=value.trim(); if(!q||loading)return;
    setMessages(m=>[...m,{role:'user',text:q}]);setInput('');setLoading(true);setLoadingStatus('Loading local embedding model…');setError('');
    try{
      const { embedText } = await import('./lib/embeddings');
      const embedding = await embedText(q);
      setLoadingStatus('Retrieving relevant context…');
      const response=await fetch((apiBase||'')+'/api/chat',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({question:q,embedding})
      });
      const data=await response.json();
      if(!response.ok)throw new Error(data.detail||'The assistant could not answer right now.');
      setMessages(m=>[...m,{role:'assistant',text:data.answer||'No answer was returned.',sources:data.sources||[]}]);
    }catch(err){
      const message=err instanceof Error?err.message:'Unable to reach the portfolio assistant.';
      setError(message);
      setMessages(m=>[...m,{role:'assistant',text:'I could not reach the portfolio RAG backend. Please try again in a moment.',sources:[]}]);
    }finally{setLoading(false);setLoadingStatus('')}
  };

  return <div className="assistant-overlay" role="dialog" aria-modal="true" aria-label="Portfolio assistant">
    <div className="assistant-panel">
      <div className="assistant-head"><div><div className="assistant-eyebrow"><span className="assistant-dot"/> RESUME + PROJECT KNOWLEDGE / RAG</div><h2>Ask about my work<span className="blue-period">.</span></h2><p>A local embedding model retrieves relevant resume and project notes; Groq generates the grounded answer.</p></div><button className="icon-button" onClick={onClose} aria-label="Close assistant"><X/></button></div>
      <div className="assistant-layout"><aside className="assistant-suggestions"><small>START WITH A QUESTION</small>{prompts.map(p=><button key={p} onClick={()=>send(p)}>{p}<ArrowUpRight size={13}/></button>)}<div className="assistant-scope"><small>INDEXED SOURCES</small><span>Resume · Experience & skills</span><span>Aura · Project & architecture</span><span>Draftwise · Agent workflow</span><span>Local MiniLM embeddings · vector retrieval</span></div></aside>
      <div className="assistant-conversation"><div className="conversation-feed">{messages.length===0?<div className="conversation-empty"><Bot size={24}/><h3>What would you like to know?</h3><p>Ask about my experience, measurable outcomes, technical skills or project implementation.</p></div>:messages.map((m,i)=><div className={'message '+m.role} key={i}><small>{m.role==='user'?'YOU':'PORTFOLIO RAG ASSISTANT'}</small><p>{m.text}</p>{m.role==='assistant'&&m.sources&&m.sources.length>0&&<div className="source-citations"><span className="source-note">RETRIEVED SOURCES</span>{m.sources.map((source,j)=><span className="source-chip" key={source.source+'-'+source.chunk+'-'+j}>{source.title} · chunk {source.chunk+1}</span>)}</div>}</div>)}{loading&&<div className="message assistant"><small>PORTFOLIO RAG ASSISTANT</small><p className="typing">{loadingStatus||'Preparing your answer…'}</p></div>}</div>
      {error&&<div className="assistant-error">{error}</div>}
      <form className="assistant-composer" onSubmit={e=>{e.preventDefault();send()}}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask about my experience, Aura, Draftwise…" aria-label="Ask a question"/><button type="submit" disabled={!input.trim()||loading} aria-label="Send question"><Send size={16}/></button></form><div className="assistant-disclaimer">RETRIEVAL-AUGMENTED ANSWERS · RESUME + PROJECT KNOWLEDGE BASE</div></div></div>
    </div>
  </div>;
}

export default function App(){
  const [active,setActive]=useState('home');
  const [selected,setSelected]=useState<Project|null>(null);
  const [assistant,setAssistant]=useState(false);
  const [mobileMenu,setMobileMenu]=useState(false);
  const [filter,setFilter]=useState('ALL');
  const [scroll,setScroll]=useState(0);
  useEffect(()=>{const onScroll=()=>setScroll(window.scrollY);window.addEventListener('scroll',onScroll);return()=>window.removeEventListener('scroll',onScroll)},[]);
  useEffect(()=>{document.body.style.overflow=assistant?'hidden':'';return()=>{document.body.style.overflow=''}},[assistant]);
  const filtered=useMemo(()=>projects.filter(p=>filter==='ALL'||p.category.includes(filter)),[filter]);
  const go=(id:string)=>{setActive(id);setMobileMenu(false);setSelected(null);document.getElementById(id)?.scrollIntoView({behavior:'smooth'});};
  if(selected)return <><Header go={go} active="work" onAsk={()=>setAssistant(true)}/><ProjectDetail project={selected} onBack={()=>{setSelected(null);setTimeout(()=>document.getElementById('work')?.scrollIntoView(),0)}}/>{assistant&&<Assistant onClose={()=>setAssistant(false)}/>}</>;
  return <div className="site-shell">
    <Header go={go} active={active} onAsk={()=>setAssistant(true)} mobileMenu={mobileMenu} setMobileMenu={setMobileMenu}/>
    <main>
      <section className="hero-section" id="home">
        <div className="hero-meta"><span><i className="availability-dot"/> APPLIED AI ENGINEERING</span><span>BASED IN INDIA · OPEN TO OPPORTUNITIES</span></div>
        <div className="hero-main">
          <div className="hero-copy"><div className="hero-eyebrow"><span className="eyebrow-rule"/> BUILDING / INTEGRATING / SHIPPING</div><h1>AI systems,<br/>built for <em>real work.</em></h1><p className="hero-description">I build applied AI products across agentic workflows, retrieval systems and full-stack software — taking ideas from model orchestration to a working product.</p><div className="hero-actions"><button className="primary-button" onClick={()=>go('work')}>Explore selected work <ArrowRight size={15}/></button><button className="text-button" onClick={()=>setAssistant(true)}>Ask my portfolio <Command size={14}/></button></div><div className="hero-roleline"><span>AGENTIC AI</span><i/><span>GENERATIVE AI</span><i/><span>FDE / AI PRODUCT</span></div></div>
          <div className="hero-system"><div className="system-head"><span>REFERENCE SYSTEM / 001</span><span>LLM APPLICATION FLOW</span></div><div className="system-input"><span className="system-symbol">↳</span><div><small>INPUT</small><b>Problem / user context</b></div></div><div className="system-connector"><i/></div><div className="system-orchestrator"><div className="orchestrator-icon"><Network size={17}/></div><div><small>ORCHESTRATION LAYER</small><b>Route · Retrieve · Reason · Execute</b></div><span className="system-live">01</span></div><div className="system-branches"><div><Database/><b>Knowledge</b><small>Retrieval</small></div><div><Braces/><b>Models</b><small>Inference</small></div><div><Workflow/><b>Tools</b><small>Execution</small></div></div><div className="system-output"><span>OUTPUT</span><b>Useful, grounded software</b><Check size={15}/></div><div className="system-foot"><span>DESIGN THE SYSTEM</span><span>SHIP THE PRODUCT</span></div></div>
        </div>
        <div className="hero-bottom"><span>SELECTED WORK / 2026</span><span>SCROLL TO EXPLORE <ArrowDown size={13}/></span><span>01 — 02</span></div>
      </section>

      <section className="work-section section-wrap" id="work">
        <SectionIntro number="01" label="SELECTED WORK" title="Built, integrated, shipped." copy="Two applied AI products. Different problems, different system patterns — connected by the work of making models useful inside real software."/>
        <div className="work-filters">{['ALL','VIDEO INTELLIGENCE','AGENTIC WORKFLOW'].map((f,i)=><button key={f} className={filter===f?'selected':''} onClick={()=>setFilter(f)}>{f}</button>)}</div>
        <div className="project-list">{filtered.map(project=><article className="project-row" key={project.id}>
          <div className="project-number">{project.number}</div>
          <button className="project-main" onClick={()=>setSelected(project)}><span className="project-category">{project.category}</span><h3>{project.name}<ArrowUpRight size={18}/></h3><p>{project.summary}</p><div className="project-stack">{project.stack.map(x=><span key={x}>{x}</span>)}</div><span className="case-link">VIEW ENGINEERING NOTES <ArrowRight size={13}/></span></button>
          <div className="project-preview">{project.id==='aura'?<AuraVisual/>:<DraftwiseVisual/>}</div>
        </article>)}</div>
      </section>

      <section className="systems-section" id="systems"><div className="section-wrap"><SectionIntro number="02" label="ENGINEERING APPROACH" title="From model capability to product behaviour." copy="The interesting work is in the integration: context, control flow, failure handling and the interface around the model."/><div className="systems-grid"><div className="systems-statement"><span className="section-label">A PRACTICAL SYSTEMS VIEW</span><h3>Make the model useful.<br/><em>Make the system reliable.</em></h3><p>I approach applied AI as a product engineering problem: understand the user task, choose a fitting system pattern, connect the data and tools, then make the behaviour observable and usable.</p></div><div className="systems-rows">{[{n:'01',t:'ORCHESTRATION',d:'Explicit state, routing and controlled agent loops.'},{n:'02',t:'RETRIEVAL',d:'Relevant context before generation; answers tied to source material.'},{n:'03',t:'INTEGRATION',d:'Model workflows connected to APIs and usable interfaces.'},{n:'04',t:'DELIVERY',d:'Deployment, configuration, error paths and iteration.'}].map(x=><div className="systems-row" key={x.n}><span>{x.n}</span><b>{x.t}</b><p>{x.d}</p><ArrowUpRight size={14}/></div>)}</div></div><div className="systems-architecture"><div className="architecture-heading"><span>APPLICATION LIFECYCLE / CONCEPTUAL MAP</span><span>01 — 04</span></div><ArchitectureStrip items={['User problem','Application layer','AI workflow','Tools & data','Delivered outcome']}/></div></div></section>

      <section className="about-section section-wrap" id="about"><SectionIntro number="03" label="BACKGROUND" title="Engineering with a product lens." copy="I’m Chirag Agrawal, an Information Technology graduate from NSUT. I enjoy building software where the AI workflow and the product experience have to work together."/><div className="about-grid"><div className="about-note"><span className="section-label">CURRENT DIRECTION</span><h3>Applied AI.<br/>Agentic systems.<br/><em>Product delivery.</em></h3><p>Interested in Agentic AI Engineer, Generative AI Engineer, Forward Deployed Engineer and AI Product Engineering opportunities.</p><a href="https://github.com/chirag079" target="_blank" rel="noreferrer">GITHUB PROFILE <ArrowUpRight size={14}/></a></div><div className="about-facts"><div><small>EXPERIENCE</small><b>Forward Deployed Engineer Intern · UnifyApps</b><span>Jan–May 2026 · Swiggy engagement across 3 business use cases</span></div><div><small>DELIVERY IMPACT</small><b>600K+ records processed</b><span>NULL classifications reduced from 35% to 5% · 80% valid MSKU coverage</span></div><div><small>EDUCATION</small><b>B.Tech, Information Technology</b><span>Netaji Subhas University of Technology · 2022–2026 · 8.81/10</span></div><div><small>PROJECTS FEATURED</small><b>Aura / Draftwise</b><span>Video intelligence · Agentic writing workflow</span></div><div><small>CORE TECHNOLOGIES</small><b>Python · TypeScript · React · FastAPI</b><span>LangGraph · LangChain · RAG · PostgreSQL</span></div><div><small>CONTACT</small><b>Open to relevant conversations</b><span>Connect via LinkedIn or GitHub</span></div></div></div></section>
      <section className="contact-section" id="contact"><div className="section-wrap contact-inner"><span className="section-label">NEXT / COLLABORATION</span><h2>Have a real problem<br/>to put AI to work on<span className="blue-period">?</span></h2><p>Interested in teams building and deploying AI products in the real world.</p><div className="contact-actions"><a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">CONNECT ON LINKEDIN <ArrowUpRight size={15}/></a><a href="https://github.com/chirag079" target="_blank" rel="noreferrer">GITHUB <ArrowUpRight size={15}/></a><button onClick={()=>setAssistant(true)}>ASK MY PORTFOLIO <Command size={14}/></button></div></div></section>
    </main>
    <Footer/>
    {assistant&&<Assistant onClose={()=>setAssistant(false)}/>}
    <button className={'floating-ask '+(scroll>400?'visible':'')} onClick={()=>setAssistant(true)}><Bot size={16}/> ASK AI</button>
  </div>;
}

function Header({go,active,onAsk,mobileMenu,setMobileMenu}:{go:(x:string)=>void;active:string;onAsk:()=>void;mobileMenu?:boolean;setMobileMenu?:(x:boolean)=>void}){
 return <header className="site-header"><div className="header-inner"><button className="wordmark" onClick={()=>go('home')}>CA<span>.</span></button><nav className="desktop-nav">{nav.map(n=><button key={n.id} className={active===n.id?'active':''} onClick={()=>go(n.id)}>{n.label}</button>)}</nav><div className="header-right"><span className="header-availability"><i/> OPEN TO OPPORTUNITIES</span><button className="ask-button" onClick={onAsk}>ASK AI <Command size={12}/></button><button className="mobile-menu-button" onClick={()=>setMobileMenu?.(!mobileMenu)} aria-label="Toggle menu">{mobileMenu?<X/>:<Menu/>}</button></div></div>{mobileMenu&&<nav className="mobile-nav">{nav.map(n=><button key={n.id} onClick={()=>go(n.id)}>{n.label}<ArrowUpRight size={14}/></button>)}<button onClick={onAsk}>Ask AI <Bot size={14}/></button></nav>}</header>;
}

function SectionIntro({number,label,title,copy}:{number:string;label:string;title:string;copy:string}){
 return <div className="section-intro"><div className="section-intro-left"><span className="section-number">{number}</span><span className="section-label">{label}</span></div><div className="section-intro-main"><h2>{title}</h2><p>{copy}</p></div></div>;
}
function Footer(){return <footer className="site-footer"><div className="footer-inner"><span className="footer-mark">CA.</span><span>APPLIED AI ENGINEERING / 2026</span><div><a href="https://github.com/chirag079" aria-label="GitHub"><Github size={15}/></a><a href="https://www.linkedin.com/" aria-label="LinkedIn"><Linkedin size={15}/></a><a href="#home" aria-label="Back to top"><ArrowDown className="up-arrow" size={15}/></a></div><span>BUILT WITH INTENT.</span></div></footer>}
