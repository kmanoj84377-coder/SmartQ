import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Ticket, Activity, Bell, LayoutDashboard, ChartColumn, UserPlus, CircleCheck, Globe, Mail, Share2 } from 'lucide-react';

const features = [
  [Ticket, 'Digital tokens', 'Get a numbered token from your own device.'],
  [Activity, 'Live queue tracking', 'Watch the Now Serving number change in real time.'],
  [Bell, 'Turn alerts', 'The app tells you when your turn is near.'],
  [LayoutDashboard, 'Admin dashboard', 'Set up services and run each counter.'],
  [ChartColumn, 'Queue analytics', 'See tokens and appointments by status.'],
];
const steps = [[UserPlus, 'Register'], [Ticket, 'Generate token'], [Activity, 'Track queue'], [CircleCheck, 'Get served']];
const Stat = ({ label, value }) => (
  <div className="rounded-2xl bg-white/80 p-4"><p className="text-2xl font-extrabold text-indigo-950">{value}</p><p className="text-sm text-slate-500">{label}</p></div>
);
const Title = ({ children }) => <h2 className="mb-8 text-center text-3xl font-extrabold tracking-tight text-indigo-950">{children}</h2>;
const section = 'mx-auto max-w-6xl scroll-mt-24 px-4 py-16';

export default function Home({ start }) {
  const { hash } = useLocation();
  useEffect(() => { document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  const [queue, setQueue] = useState([25, 26, 27, 28]);
  const [served, setServed] = useState(24);
  const next = () => { if (queue.length) { setServed(queue[0]); setQueue(queue.slice(1)); } };
  const add = () => setQueue([...queue, Math.max(served, ...queue) + 1]);

  return (
    <div id="top">
      <section className={`${section} grid items-center gap-10 md:grid-cols-2`}>
        <div>
          <h1 className="text-5xl font-extrabold leading-tight tracking-tight text-indigo-950 sm:text-6xl">Skip the Queue. Save Your Time.</h1>
          <p className="my-6 max-w-md text-lg text-slate-600">Join a queue or book a time slot online, and arrive when it is nearly your turn.</p>
          <Link to={start} className="btn">Get started</Link>
        </div>
        <div className="rounded-[2.5rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 p-6 text-white shadow-2xl shadow-indigo-500/30 sm:p-10">
          <p className="text-blue-100">Now serving</p>
          <p className="text-8xl font-extrabold">A{served}</p>
          <div className="mt-6 flex gap-2">
            {[1, 2, 3, 4].map(n => <span key={n} className="grid size-12 place-items-center rounded-full bg-white/20 font-bold transition hover:-translate-y-1">{served + n}</span>)}
          </div>
          <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white p-4 text-slate-800"><Bell className="text-violet-600" /> Get ready, 2 people ahead of you</div>
        </div>
      </section>

      <section id="features" className={section}>
        <Title>Features</Title>
        <div className="flex flex-wrap justify-center gap-5">
          {features.map(([Icon, name, text]) => (
            <article key={name} className="glass w-full p-6 transition hover:-translate-y-1 sm:w-80">
              <Icon className="mb-4 text-violet-600" size={30} /><h3 className="font-bold">{name}</h3><p className="mt-1 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how" className={section}>
        <Title>How it works</Title>
        <ol className="grid gap-5 sm:grid-cols-4">
          {steps.map(([Icon, name], i) => (
            <li key={name} className="glass flex flex-col items-center gap-3 p-6 text-center font-bold"><Icon className="text-blue-600" />{i + 1}. {name}</li>
          ))}
        </ol>
      </section>

      <section className={section}>
        <Title>Dashboard preview</Title>
        <p className="-mt-5 mb-6 text-center text-slate-500">A demo with sample data. Try the buttons.</p>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass p-6">
            <h3 className="mb-4 font-bold">Customer view</h3>
            <div className="grid grid-cols-2 gap-3">
              <Stat label="Your token" value="A28" />
              <Stat label="People ahead" value={queue.filter(n => n < 28).length} />
              <Stat label="Estimated wait" value={queue.filter(n => n < 28).length * 5 + ' min'} />
              <Stat label="Status" value={served === 28 ? 'Your turn' : served > 28 ? 'Served' : 'Waiting'} />
            </div>
          </div>
          <div className="glass p-6">
            <h3 className="mb-4 font-bold">Counter view</h3>
            <div className="grid grid-cols-3 gap-3"><Stat label="Serving" value={'A' + served} /><Stat label="Waiting" value={queue.length} /><Stat label="Longest wait" value={queue.length * 5 + ' m'} /></div>
            <p className="my-4 min-h-6 text-slate-600">{queue.map(n => 'A' + n).join(', ') || 'Queue is empty'}</p>
            <div className="flex flex-wrap gap-3">
              <button className="btn" onClick={next}>Serve next</button>
              <button className="cursor-pointer rounded-full border border-violet-200 bg-white px-5 py-2.5 font-semibold text-violet-700 hover:bg-violet-50" onClick={add}>Add customer</button>
            </div>
          </div>
        </div>
      </section>

      <section className={section}>
        <div className="grid gap-4 rounded-3xl bg-indigo-950 p-6 text-center sm:grid-cols-3">
          <Stat label="Customers served (sample)" value="1,248" /><Stat label="Active queues (sample)" value="12" /><Stat label="Average wait (sample)" value="8 min" />
        </div>
      </section>

      <footer id="about" className="scroll-mt-24 border-t border-white bg-white/60">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-slate-600 sm:grid-cols-3">
          <div><h3 className="font-bold text-indigo-950">About SmartQ</h3><p className="mt-2">A college project that replaces waiting lines with digital queues.</p></div>
          <div><h3 className="font-bold text-indigo-950">Contact</h3><p className="mt-2">your-email@example.com</p>
            <div className="mt-3 flex gap-3">
              <a href="https://github.com" aria-label="GitHub"><Globe /></a>
              <a href="mailto:your-email@example.com" aria-label="Email"><Mail /></a>
              <a href="https://www.linkedin.com" aria-label="LinkedIn"><Share2 /></a>
            </div>
          </div>
          <details><summary className="cursor-pointer font-bold text-indigo-950">Privacy policy</summary><p className="mt-2">SmartQ stores your name, phone number, a hashed password, and your tokens and bookings to run the service.</p></details>
        </div>
      </footer>
    </div>
  );
}
