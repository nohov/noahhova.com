// Claims come from public sources only: a public repo, its description, or a live site.
const projects = [
  { name: "Stony Brook Maps", status: "Live", text: "An illustrated, interactive map of the Stony Brook campus.", href: "https://stonybrookmaps.com" },
  { name: "Praeceler", status: "Result", text: "Serving research for Muse Spark Open. An SGLang patch scored 1.0215× stock on eight H200 GPUs, with 4.28% higher throughput at 32 concurrent users." },
  { name: "Locatio", status: "Dataset", text: "Winning hackathon projects from 22 public sources, ranked by how unlike the winners of other hackathons they are.", href: "https://github.com/nohov/Locatio" },
  { name: "ScavScrap", status: "Prototype", text: "A guided electronics lesson using smart glasses is planned. A working relay streams camera frames to a laptop.", href: "https://github.com/nohov/Sightcuit" },
  { name: "Smart door-chain release", status: "Prototype", text: "A printable servo mount and spool designed to release an existing door chain remotely. This prototype has not been physically fitted or security tested.", href: "https://github.com/nohov/smart-door-chain-release" },
  { name: "Deep-ML", status: "Practice", text: "My own Python solutions to machine learning and math practice problems.", href: "https://github.com/nohov/deep-ml" },
  { name: "This website", status: "Source", text: "Source code for this personal website.", href: "https://github.com/nohov/noahhova.com" },
];

const socials = [
  { name: "GitHub", href: "https://github.com/nohov" },
  { name: "X", href: "https://x.com/NoahHova" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/noahhova/" },
];

const respeak = "https://www.respeaktherapy.com";

const philosophy = <>I think AI may eventually do most of our work better than we can. That leaves an older question: what makes a life good when ability is no longer rare? <a href="https://aristotle.johnhboyer.com/EN/book/1/" target="_blank" rel="noreferrer">Aristotle</a> located the good life in virtuous activity; <a href="https://texts.stoameditation.com/read/meditations/8/59" target="_blank" rel="noreferrer">Marcus Aurelius</a> wrote that we exist for one another. I suspect helping someone matters for more than the result. If a machine can do the job better, what are we still doing for each other?</>;

// Laid out like a published patent. Keep the (*) notice, and keep claims to public facts.
const patentNo = "NH 001";
const patentDate = "Dec. 25, 2026";

function Box({ x, y, width = 140, label, number }) {
  return <g><rect x={x} y={y} width={width} height="56" /><text x={x + width / 2} y={y + 25}>{label}</text><text className="numeral" x={x + width / 2} y={y + 44}>{number}</text></g>;
}

// The invention is Noah, so the front-page figure is a diagram of Noah.
function Figure1(props) {
  return <svg className="figure" viewBox="0 0 400 340" {...props}>
    <Box x={100} y={16} width={200} label="NOAH HOVA" number="10" />
    <path d="M200 72V264M175 132H225M175 198H225M175 264H225" />
    <Box x={25} y={104} width={150} label="MACHINE LEARNING" number="12" /><Box x={225} y={104} width={150} label="MATHEMATICS" number="14" />
    <Box x={25} y={170} width={150} label="EQUITIES" number="16" /><Box x={225} y={170} width={150} label="RESPEAK" number="18" />
    <Box x={25} y={236} width={150} label="SOFTWARE" number="20" /><Box x={225} y={236} width={150} label="HARDWARE" number="22" />
    <text className="caption" x="200" y="328">FIG. 1</text>
  </svg>;
}

function Figure2(props) {
  return <svg className="figure" viewBox="0 0 400 340" {...props}>
    <Box x={100} y={16} width={200} label="32 CONCURRENT USERS" number="30" />
    <path d="M200 72V104M194 94 200 104 206 94M200 188V220M194 210 200 220 206 210" />
    <rect x="60" y="104" width="280" height="84" /><text x="130" y="143">SGLANG</text><text className="numeral" x="130" y="162">32</text>
    <Box x={210} y={118} width={110} label="PATCH" number="34" />
    <rect x="30" y="220" width="340" height="74" />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={45 + i * 40} y="232" width="30" height="28" />)}
    <text x="188" y="282">EIGHT H200 GPUS</text><text className="numeral" x="262" y="282">36</text>
    <text className="caption" x="200" y="330">FIG. 2</text>
  </svg>;
}

// One entry of a matrix product: row 1 of A times column 2 of B.
function Figure3(props) {
  const matrix = (x, shaded) => <g>
    <rect className="hatched" {...shaded} />
    <path d={`M${x} 80h90v90h-90zM${x + 30} 80v90M${x + 60} 80v90M${x} 110h90M${x} 140h90`} />
  </g>;
  return <svg className="figure" viewBox="0 0 400 310" {...props}>
    <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" /></pattern></defs>
    {matrix(25, { x: 25, y: 80, width: 90, height: 30 })}
    {matrix(155, { x: 185, y: 80, width: 30, height: 90 })}
    {matrix(285, { x: 315, y: 80, width: 30, height: 30 })}
    <path d="M70 80q2-22 14-30M200 80q2-22 14-30M330 80q2-22 14-30" />
    <text x="94" y="50">40</text><text x="224" y="50">42</text><text x="354" y="50">44</text>
    <text x="135" y="130">×</text><text x="265" y="130">=</text>
    <text x="70" y="192">A</text><text x="200" y="192">B</text><text x="330" y="192">C</text>
    <text x="200" y="236">c₁₂ = a₁₁b₁₂ + a₁₂b₂₂ + a₁₃b₃₂</text>
    <text className="caption" x="200" y="290">FIG. 3</text>
  </svg>;
}

function Figure4(props) {
  return <svg className="figure" viewBox="0 0 400 440" {...props}>
    <Box x={110} y={20} width={180} label="HIGH SCHOOL" number="100" />
    <path d="M200 76V120M194 110 200 120 206 110M200 120 300 180 200 240 100 180ZM200 240V300M194 290 200 300 206 290M290 328H350V180H300M310 174 300 180 310 186" />
    <text x="200" y="176">PAYING</text><text x="200" y="192">ATTENTION?</text><text className="numeral" x="200" y="212">102</text>
    <text x="220" y="272">NO</text>
    <Box x={110} y={300} width={180} label="TRADE EQUITIES (400K)" number="104" />
    <text className="caption" x="200" y="420">FIG. 4</text>
  </svg>;
}

function DrawingSheet({ number, children }) {
  return <div className="sheet drawing-sheet">
    <p className="sheet-header"><span>Personal Patent</span><span>{patentDate}</span><span>Sheet {number} of 4</span><span>{patentNo}</span></p>
    {children}
  </div>;
}

// Machine learning and math lead the patent; the other projects follow.
const leadProjects = ["Praeceler", "Deep-ML"].map(name => projects.find(project => project.name === name));
const otherProjects = projects.filter(project => !leadProjects.includes(project));

export function Patent() {
  return <section className="patent" id="patent" aria-labelledby="patent-title">
    <nav className="site-links" aria-label="Links"><a href="#top">Home</a><a href="#projects">Projects</a><a href="/ai.html">AI profile</a></nav>
    <div className="sheet">
      <div className="barcode" aria-hidden="true"><i />NH001</div>
      <header>
        <p><span>(12)</span> <strong className="kind">Personal Patent</strong><br /><strong className="surname">Hova</strong></p>
        <p><span>(10)</span> <strong>Patent No.: <b>{patentNo}</b></strong><br /><span>(45)</span> <strong>Date of Patent: <b>{patentDate}</b></strong></p>
      </header>
      <div className="front">
        <div>
          <p className="field"><span>(54)</span><strong id="patent-title" role="heading" aria-level="1">NOAH HOVA</strong></p>
          <p className="field"><span>(71)</span><span>Applicant: <strong>Noah Hova</strong>, Queens, NY (US)</span></p>
          <p className="field"><span>(72)</span><span>Inventor: <strong>Noah Hova</strong>, Queens, NY (US)</span></p>
          <p className="field"><span>( * )</span><span className="notice">Notice: Laid out like a patent. Not an actual patent or application.</span></p>
          <p className="field"><span>(58)</span><span><strong>Field of Classification Search</strong><br />Machine learning; mathematics; equities; software; hardware</span></p>
          <div className="field"><span>(56)</span><div>
            <h2>References Cited</h2>
            <h3>Other Publications</h3>
            <ul className="references">
              {[...leadProjects, { name: "Respeak", href: respeak }, ...otherProjects, ...socials].filter(({ href }) => href).map(({ name, href }) => <li key={name}><a href={href} target="_blank" rel="noreferrer">{name}, {href.replace(/^https:\/\/(www\.)?|\/$/g, "")}</a></li>)}
            </ul>
          </div></div>
        </div>
        <div>
          <div className="field"><span>(57)</span><h2>Abstract</h2></div>
          <p className="abstract">Noah Hova, a person from Queens who works on machine learning and studies mathematics at Stony Brook University. Hova worked on serving research in which an SGLang patch scored 1.0215× stock on eight H200 GPUs, writes solutions to machine learning and math problems by hand, traded equities in high school instead of paying attention (400k), and founded Respeak, a speech practice app for people with aphasia after a stroke.</p>
          <p className="count">{otherProjects.length + 5} Claims, 4 Drawing Sheets</p>
        </div>
      </div>
      <Figure1 aria-hidden="true" />
    </div>
    <DrawingSheet number={1}><Figure1 role="img" aria-label="FIG. 1: block diagram of Noah Hova 10, connected to machine learning 12, mathematics 14, equities 16, Respeak 18, software 20 and hardware 22" /></DrawingSheet>
    <DrawingSheet number={2}><Figure2 role="img" aria-label="FIG. 2: 32 concurrent users 30 send requests to SGLang 32, which includes a patch 34 and runs on eight H200 GPUs 36" /></DrawingSheet>
    <DrawingSheet number={3}><Figure3 role="img" aria-label="FIG. 3: matrix A times matrix B equals matrix C. Row 40 of A and column 42 of B produce entry 44 of C." /></DrawingSheet>
    <DrawingSheet number={4}><Figure4 role="img" aria-label="FIG. 4: flowchart. High school 100 leads to the question paying attention? 102. No leads to trade equities (400k) 104, which returns to the question." /></DrawingSheet>
    <div className="sheet">
      <p className="column-numbers" aria-hidden="true"><span>1</span><strong>{patentNo}</strong><span>2</span></p>
      <div className="specification">
        <div className="line-numbers" aria-hidden="true">{Array.from({ length: 13 }, (_, i) => <span key={i}>{(i + 1) * 5}</span>)}</div>
        <div className="columns">
          <p className="spec-title"><strong>NOAH HOVA</strong></p>
          <h2>Background</h2>
          <p>{philosophy}</p>
          <h2>Brief Description of the Drawings</h2>
          <p>FIG. 1 is a block diagram of Noah Hova.</p>
          <p>FIG. 2 is a block diagram of a machine learning serving system Hova worked on.</p>
          <p>FIG. 3 is a diagram of a matrix product, from a problem Hova solved.</p>
          <p>FIG. 4 is a flowchart of Hova attending high school.</p>
          <h2>Detailed Description</h2>
          <p>Referring to FIG. 1, Noah Hova <b>10</b> is a person from Queens, New York, shown with machine learning <b>12</b>, mathematics <b>14</b>, equities <b>16</b>, Respeak <b>18</b>, software <b>20</b> and hardware <b>22</b>.</p>
          <h3>Machine Learning</h3>
          <p>Referring to FIG. 2, Hova <b>10</b> worked on Praeceler, serving research for Muse Spark Open. SGLang <b>32</b> with a patch <b>34</b> scored 1.0215× stock on eight H200 GPUs <b>36</b>, with 4.28% higher throughput at 32 concurrent users <b>30</b>.</p>
          <h3>Mathematics</h3>
          <p>Hova <b>10</b> studies mathematics at Stony Brook University and writes solutions to machine learning and math practice problems by hand. Referring to FIG. 3, in one solved problem, matrix multiplication, a row <b>40</b> of a matrix A and a column <b>42</b> of a matrix B give an entry <b>44</b> of a matrix C.</p>
          <h3>Equities</h3>
          <p>Referring to FIG. 4, in high school <b>100</b> Hova <b>10</b> traded equities <b>104</b> instead of paying attention <b>102</b> (400k).</p>
          <h3>Other Work</h3>
          <p>Hova <b>10</b> founded Respeak <b>18</b>, a speech practice app for people with aphasia after a stroke.</p>
          {otherProjects.map(({ name, status, text }) => <p key={name}>{name} ({status.toLowerCase()}). {text}</p>)}
          <h2>Claims</h2>
          <p>What is claimed is:</p>
          <ol>
            <li>Noah Hova, a person who worked on machine learning serving research in which an SGLang patch scored 1.0215× stock on eight H200 GPUs.</li>
            <li>The Noah Hova of claim 1, who studies mathematics at Stony Brook University.</li>
            <li>The Noah Hova of claim 2, who writes Python solutions to machine learning and math practice problems by hand.</li>
            <li>The Noah Hova of claim 1, who traded equities in high school instead of paying attention (400k).</li>
            <li>The Noah Hova of claim 1, who founded Respeak, a speech practice app for people with aphasia after a stroke.</li>
            {otherProjects.map(({ name }) => <li key={name}>The Noah Hova of claim 1, who made the project “{name}.”</li>)}
          </ol>
          <p className="stars" aria-hidden="true">* * * * *</p>
        </div>
      </div>
    </div>
  </section>;
}
