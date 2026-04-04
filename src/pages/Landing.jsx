import { motion } from 'framer-motion';
import { ArrowRight, Play, CheckCircle2, Wifi, BarChart3, Truck, Zap, Activity, AlertCircle, ShieldCheck, UserCircle, Package, Building2, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import InteractiveDemo from '../components/InteractiveDemo';

const Landing = () => {
   const [typedText, setTypedText] = useState('');
   const fullText = "intelligent.";

   useEffect(() => {
      let i = 0;
      const interval = setInterval(() => {
         setTypedText(fullText.slice(0, i));
         i++;
         if (i > fullText.length) clearInterval(interval);
      }, 150);
      return () => clearInterval(interval);
   }, []);

   const fadeInUp = {
      initial: { opacity: 0, y: 30 },
      whileInView: { opacity: 1, y: 0 },
      viewport: { once: true },
      transition: { duration: 0.6, ease: "easeOut" }
   };

   const stagger = {
      whileInView: { transition: { staggerChildren: 0.1 } }
   };

   return (
      <div className="min-h-screen bg-background selection:bg-primary/20">
         <Navbar />

         {/* Hero Section */}
         <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
            {/* Abstract Background Decoration */}
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl -mr-64 -mt-64 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl -ml-32 -mb-32 pointer-events-none"></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
               <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
                  {/* Left Side: Text Content */}
                  <motion.div
                     className="lg:w-3/5"
                     initial={{ opacity: 0, x: -50 }}
                     animate={{ opacity: 1, x: 0 }}
                     transition={{ duration: 0.8 }}
                  >
                     <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-primary/10 rounded-full text-primary font-bold text-sm mb-8 border border-primary/20"
                     >
                        <Zap className="w-4 h-4" />
                        <span>Smart Waste Management System</span>
                     </motion.div>

                     <h1 className="text-5xl lg:text-8xl font-black text-navy leading-[1.1] mb-8">
                        Chennai's waste <br />
                        is now <br />
                        <span className="text-primary inline-flex items-center">
                           {typedText}
                           <motion.span
                              animate={{ opacity: [0, 1, 0] }}
                              transition={{ repeat: Infinity, duration: 0.8 }}
                              className="w-1.5 h-[1em] bg-primary ml-1 inline-block"
                           />
                        </span>
                     </h1>

                     <p className="text-xl text-slate-500 leading-relaxed mb-10 max-w-2xl">
                        SwachhNet turns every bin into a smart sensor — predicting
                        overflows, optimizing routes, and converting dry waste into
                        revenue. <span className="text-navy font-bold">Powered by Arduino IoT + AI.</span>
                     </p>

                     <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 mb-12">
                        <a 
                           href="/demo"
                           className="w-full sm:w-auto px-8 py-5 bg-primary text-white rounded-2xl font-bold text-lg shadow-2xl shadow-primary/30 hover:bg-primary-dark transition-all active:scale-95 flex items-center justify-center space-x-3 group"
                        >
                           <span>See Live Dashboard</span>
                           <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </a>
                        <a
                           href="#demo"
                           className="w-full sm:w-auto px-8 py-5 border-2 border-navy/10 text-navy font-black rounded-2xl text-lg hover:bg-navy/5 transition-colors flex items-center justify-center space-x-3"
                        >
                           <Play className="w-5 h-5 fill-navy" />
                           <span>Watch Demo</span>
                        </a>
                     </div>

                     <div className="flex items-center space-x-8 pt-8 border-t border-slate-200">
                        <div className="flex flex-col">
                           <span className="text-2xl font-black text-navy">5 Bins</span>
                           <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">Live Pilot</span>
                        </div>
                        <div className="w-px h-10 bg-slate-200"></div>
                        <div className="flex flex-col">
                           <span className="text-2xl font-black text-navy">Ward 42</span>
                           <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">Chennai Pilot</span>
                        </div>
                        <div className="w-px h-10 bg-slate-200"></div>
                        <div className="flex flex-col">
                           <span className="text-2xl font-black text-accent">Real-time</span>
                           <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">Data Stream</span>
                        </div>
                     </div>
                  </motion.div>

                  {/* Right Side: Mockup Animation */}
                  <motion.div
                     className="lg:w-2/5 relative"
                     initial={{ opacity: 0, scale: 0.8, x: 50 }}
                     animate={{ opacity: 1, scale: 1, x: 0 }}
                     transition={{ duration: 1, delay: 0.2 }}
                  >
                     <div className="relative z-10 bg-white rounded-[40px] shadow-2xl shadow-navy/10 border-8 border-white overflow-hidden aspect-[4/5] p-6 lg:p-8 flex flex-col">
                        <div className="flex justify-between items-center mb-8">
                           <div className="flex space-x-1">
                              {[...Array(3)].map((_, i) => <div key={i} className="w-2.5 h-2.5 rounded-full bg-slate-100"></div>)}
                           </div>
                           <div className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black rounded-full uppercase tracking-widest">
                              Live Stream
                           </div>
                        </div>

                        {/* Animated Elements inside mockup */}
                        <div className="flex-grow space-y-6">
                           <motion.div
                              initial={{ x: -20, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              transition={{ delay: 0.8 }}
                              className="p-5 bg-slate-50 rounded-2xl border border-slate-100"
                           >
                              <div className="flex justify-between items-end">
                                 <div>
                                    <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-1">Bin Fill Gauge</p>
                                    <p className="text-3xl font-black text-navy">78%</p>
                                 </div>
                                 <Activity className="w-8 h-8 text-accent animate-pulse" />
                              </div>
                              <div className="mt-4 w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                                 <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: '78%' }}
                                    transition={{ duration: 1.5, delay: 1 }}
                                    className="h-full bg-accent"
                                 />
                              </div>
                           </motion.div>

                           <div className="grid grid-cols-2 gap-4">
                              <motion.div
                                 initial={{ scale: 0.8, opacity: 0 }}
                                 animate={{ scale: 1, opacity: 1 }}
                                 transition={{ delay: 1.2 }}
                                 className="p-4 bg-danger/5 rounded-2xl border border-danger/20"
                              >
                                 <div className="w-8 h-8 rounded-lg bg-danger text-white flex items-center justify-center mb-2">
                                    <AlertCircle className="w-5 h-5" />
                                 </div>
                                 <p className="text-[10px] font-black text-danger uppercase tracking-tighter">BIN_003 Overflow</p>
                              </motion.div>
                              <motion.div
                                 initial={{ scale: 0.8, opacity: 0 }}
                                 animate={{ scale: 1, opacity: 1 }}
                                 transition={{ delay: 1.4 }}
                                 className="p-4 bg-success/5 rounded-2xl border border-success/20"
                              >
                                 <div className="w-8 h-8 rounded-lg bg-success text-white flex items-center justify-center mb-2">
                                    <CheckCircle2 className="w-5 h-5" />
                                 </div>
                                 <p className="text-[10px] font-black text-success uppercase tracking-tighter">Collected 4:05PM</p>
                              </motion.div>
                           </div>

                           <motion.div
                              initial={{ y: 20, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              transition={{ delay: 1.6 }}
                              className="flex-grow p-4 bg-navy text-white rounded-2xl"
                           >
                              <div className="flex items-center space-x-2 mb-4">
                                 <BarChart3 className="w-4 h-4 text-primary" />
                                 <span className="text-[10px] font-black uppercase tracking-widest">Efficiency Trend</span>
                              </div>
                              <div className="flex items-end justify-between h-20 space-x-1">
                                 {[40, 60, 45, 80, 55, 90, 78].map((h, i) => (
                                    <motion.div
                                       key={i}
                                       initial={{ height: 0 }}
                                       animate={{ height: `${h}%` }}
                                       transition={{ duration: 0.5, delay: 1.8 + i * 0.1 }}
                                       className="flex-grow bg-primary/30 rounded-t-sm"
                                    />
                                 ))}
                              </div>
                           </motion.div>
                        </div>
                     </div>

                     {/* Back Decor */}
                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] opacity-20 z-0 pointer-events-none">
                        <div className="w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary via-transparent to-transparent blur-3xl"></div>
                        <div className="grid grid-cols-10 gap-8 opacity-10 mt-10">
                           {[...Array(50)].map((_, i) => <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary/40"></div>)}
                        </div>
                     </div>
                  </motion.div>
               </div>
            </div>
         </section>

         {/* How It Works Section */}
         <section id="how-it-works" className="py-24 bg-white relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
               <div className="text-center mb-20 space-y-4">
                  <motion.h2
                     {...fadeInUp}
                     className="text-4xl lg:text-5xl font-black text-navy"
                  >
                     From bin to insight <span className="text-primary italic">in 3 steps</span>
                  </motion.h2>
                  <motion.div
                     initial={{ width: 0 }}
                     whileInView={{ width: 80 }}
                     className="h-1.5 bg-accent mx-auto rounded-full"
                  />
               </div>

               <motion.div
                  variants={stagger}
                  className="grid grid-cols-1 md:grid-cols-3 gap-12"
               >
                  {[
                     {
                        step: "01",
                        title: "Sense",
                        icon: Wifi,
                        desc: "HC-SR04 ultrasonic sensors inside each bin measure fill levels every 5 seconds and transmit data over serial to our edge processor."
                     },
                     {
                        step: "02",
                        title: "Analyse",
                        icon: BarChart3,
                        desc: "Our platform processes the data stream, detects overflow risk, predicts next fill time using historical patterns, and triggers smart alerts."
                     },
                     {
                        step: "03",
                        title: "Act",
                        icon: Truck,
                        desc: "Ward officers get real-time alerts. Workers receive optimized pickup routes. Kabadiwalas get dry waste pickup notifications. Everyone acts on data."
                     }
                  ].map((item, i) => (
                     <motion.div
                        key={i}
                        {...fadeInUp}
                        className="p-10 bg-slate-50 rounded-[40px] border border-slate-100 hover:border-primary/20 transition-all group"
                     >
                        <div className="flex justify-between items-start mb-8">
                           <div className="w-16 h-16 rounded-3xl bg-white shadow-xl shadow-slate-200/50 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500">
                              <item.icon className="w-8 h-8" />
                           </div>
                           <span className="text-5xl font-black text-slate-200 group-hover:text-primary/10 transition-colors uppercase tracking-tighter">
                              {item.step}
                           </span>
                        </div>
                        <h3 className="text-2xl font-black text-navy mb-4">{item.title}</h3>
                        <p className="text-slate-500 font-medium leading-relaxed">
                           {item.desc}
                        </p>
                     </motion.div>
                  ))}
               </motion.div>
            </div>
         </section>

         <InteractiveDemo />

         {/* Impact Numbers */}
         <section id="impact" className="py-32 bg-navy text-white overflow-hidden relative">
            <div className="absolute inset-0 opacity-10 pointer-events-none">
               <div className="h-full w-full bg-[radial-gradient(#0D9488_1px,transparent_1px)] [background-size:32px_32px]"></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
               <div className="text-center mb-24">
                  <h2 className="text-4xl lg:text-6xl font-black mb-4">Real impact. <span className="text-primary italic font-medium">Real numbers.</span></h2>
                  <p className="text-slate-400 font-bold uppercase tracking-[0.4em] text-sm">Quantifying the Waste Revolution</p>
               </div>

               <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  {[
                     { label: "Fuel saved with dynamic routing", val: "30", unit: "%" },
                     { label: "Reduction in overflow complaints", val: "60", unit: "%" },
                     { label: "Value recovered per bin/month", val: "272", unit: "Rs.", prefix: "Rs." },
                     { label: "Collection events timestamped", val: "100", unit: "%" },
                  ].map((item, i) => (
                     <motion.div
                        key={i}
                        {...fadeInUp}
                        className="text-center space-y-4"
                     >
                        <div className="text-5xl lg:text-8xl font-black text-primary font-tabular tracking-tighter">
                           {item.prefix && <span className="text-2xl lg:text-4xl align-top mr-1">{item.prefix}</span>}
                           {item.val}
                           {!item.prefix && <span className="text-2xl lg:text-4xl align-top ml-1 text-white opacity-40">{item.unit}</span>}
                        </div>
                        <p className="text-slate-400 font-bold text-sm max-w-[160px] mx-auto uppercase tracking-wide leading-relaxed">
                           {item.label}
                        </p>
                     </motion.div>
                  ))}
               </div>
            </div>
         </section>

         {/* Stakeholders Section */}
         <section className="py-32 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
               <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
                  <div className="max-w-2xl">
                     <h2 className="text-4xl lg:text-6xl font-black text-navy leading-tight">
                        Built for every stakeholder <br />
                        <span className="text-primary italic">in the waste chain</span>
                     </h2>
                  </div>
                  <p className="text-slate-500 font-bold max-w-xs leading-relaxed border-l-4 border-accent pl-6 capitalize">
                     Ensuring transparency, accountability and revenue for everyone involved.
                  </p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {[
                     {
                        role: "Ward Officers",
                        icon: ShieldCheck,
                        desc: "Live heatmaps, overflow alerts, worker accountability — everything in one dashboard.",
                        color: "bg-navy"
                     },
                     {
                        role: "Sanitary Workers",
                        icon: UserCircle,
                        desc: "Optimized daily routes on your phone. Scan bins, log collections, track your performance.",
                        color: "bg-primary"
                     },
                     {
                        role: "Kabadiwalas",
                        icon: Package,
                        desc: "Get notified when dry waste is ready for pickup. Log materials and earnings digitally.",
                        color: "bg-accent"
                     },
                     {
                        role: "GCC / Government",
                        icon: Building2,
                        desc: "City-wide waste intelligence. Policy data. EPR credit tracking. Budget justification.",
                        color: "bg-slate-800"
                     }
                  ].map((item, i) => (
                     <motion.div
                        key={i}
                        {...fadeInUp}
                        whileHover={{ y: -10 }}
                        className="group"
                     >
                        <div className="bg-white p-10 rounded-[40px] border-2 border-slate-50 shadow-sm group-hover:shadow-2xl group-hover:border-primary/20 transition-all duration-500 h-full flex flex-col">
                           <div className={`w-14 h-14 rounded-2xl ${item.color} text-white flex items-center justify-center mb-8 shadow-lg transition-transform group-hover:rotate-12`}>
                              <item.icon className="w-7 h-7" />
                           </div>
                           <h4 className="text-2xl font-black text-navy mb-4">{item.role}</h4>
                           <p className="text-slate-500 font-semibold leading-relaxed mb-8 flex-grow">
                              {item.desc}
                           </p>
                           <button className="flex items-center space-x-2 text-primary font-bold group">
                              <span>View Solutions</span>
                              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                           </button>
                        </div>
                     </motion.div>
                  ))}
               </div>
            </div>
         </section>

         {/* CTA Section */}
         <section id="about" className="py-32 px-4 relative">
            <motion.div
               {...fadeInUp}
               className="max-w-5xl mx-auto bg-primary rounded-[60px] p-12 lg:p-24 text-center text-white relative overflow-hidden"
            >
               {/* Background pattern */}
               <div className="absolute inset-0 opacity-10 pointer-events-none">
                  <RefreshCw className="w-96 h-96 absolute -top-24 -left-24 rotate-45" />
                  <RefreshCw className="w-96 h-96 absolute -bottom-24 -right-24 -rotate-45" />
               </div>

               <div className="relative z-10">
                  <h2 className="text-4xl lg:text-7xl font-black mb-8 leading-tight">Ready to modernize <br /> your municipality?</h2>
                  <p className="text-white/80 text-xl font-bold mb-12 max-w-2xl mx-auto">
                     Join the Chennai Ward 42 pilot program. Deploy smart sensors <br className="hidden lg:block" /> and see the difference in 24 hours.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
                     <button className="px-10 py-5 bg-white text-primary rounded-2xl font-black text-xl shadow-xl hover:shadow-2xl transition-all">
                        Get Started Today
                     </button>
                     <button className="px-10 py-5 bg-primary-dark text-white rounded-2xl font-black text-xl shadow-xl hover:bg-navy transition-all">
                        Contact GCC
                     </button>
                  </div>
               </div>
            </motion.div>
         </section>

         <Footer />
      </div>
   );
};

export default Landing;
