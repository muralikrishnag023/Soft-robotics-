import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Navigation from "@/components/layout/Navigation";
import { Button } from "@/components/ui/button";

const applications = [
  {
    title: "Healthcare",
    description: "Surgical tools, rehabilitation devices, and prosthetics that adapt to body movements.",
    icon: "🏥",
  },
  {
    title: "Underwater Exploration",
    description: "Robots that navigate coral reefs and deep-sea environments without causing damage.",
    icon: "🌊",
  },
  {
    title: "Agriculture",
    description: "Gentle grippers for harvesting delicate fruits and vegetables without bruising.",
    icon: "🌱",
  },
  {
    title: "Disaster Response",
    description: "Flexible robots that squeeze through rubble to locate survivors.",
    icon: "🚨",
  },
  {
    title: "Wearable Tech",
    description: "Exoskeletons and assistive devices that move naturally with the human body.",
    icon: "⌚",
  },
  {
    title: "Manufacturing",
    description: "Safe collaborative robots that work alongside humans on assembly lines.",
    icon: "🏭",
  },
];

const About = () => {
  return (
    <div className="min-h-screen bg-gradient-hero">
      <Navigation />

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-6">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto text-center"
          >
            <span className="inline-block px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-sm font-medium mb-6">
              Understanding the Fundamentals
            </span>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              What is{" "}
              <span className="text-gradient">Soft Robotics</span>?
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              A revolutionary approach to building machines inspired by nature's most adaptable organisms.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 px-6">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl font-bold mb-6">
                Beyond Rigid Machines
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Soft robotics is a branch of robotics that focuses on building robots using flexible, 
                  deformable materials inspired by biological organisms such as octopuses, worms, and jellyfish.
                </p>
                <p>
                  Unlike traditional rigid robots, soft robots can bend, stretch, and change shape, 
                  allowing them to safely interact with humans and adapt to complex, unpredictable environments.
                </p>
                <p>
                  Their compliant nature makes them ideal for delicate tasks, confined spaces, 
                  and environments where rigid machines may fail. This opens up entirely new possibilities 
                  in fields ranging from medicine to deep-sea exploration.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="glass-card rounded-3xl p-8 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-glow opacity-30" />
                
                <div className="relative z-10">
                  <h3 className="text-xl font-semibold mb-6 text-gradient">Key Characteristics</h3>
                  
                  <ul className="space-y-4">
                    {[
                      { title: "Flexibility", desc: "Continuous deformation without breaking" },
                      { title: "Compliance", desc: "Adapts to external forces naturally" },
                      { title: "Safety", desc: "Inherently safe for human interaction" },
                      { title: "Adaptability", desc: "Conforms to irregular surfaces and objects" },
                    ].map((item, index) => (
                      <motion.li
                        key={item.title}
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-4"
                      >
                        <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <div>
                          <span className="font-medium text-foreground">{item.title}</span>
                          <span className="text-muted-foreground"> — {item.desc}</span>
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Floating decoration */}
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-primary/10 rounded-full blur-3xl animate-pulse-slow" />
              <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-secondary/10 rounded-full blur-2xl animate-float" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Applications Grid */}
      <section className="py-24 px-6">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Real-World <span className="text-gradient-accent">Applications</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Soft robotics is revolutionizing industries where traditional robots struggle.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {applications.map((app, index) => (
              <motion.div
                key={app.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="glass-card rounded-2xl p-6 hover-lift group"
              >
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  {app.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2">{app.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{app.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-card rounded-3xl p-12 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-glow opacity-30" />
            
            <div className="relative z-10">
              <h2 className="text-3xl font-bold mb-4">
                Explore the Different Types
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto mb-8">
                Discover pneumatic, cable-driven, hydraulic, and electroactive soft robots 
                through interactive 3D models.
              </p>
              <Button asChild variant="hero" size="xl">
                <Link to="/types">
                  View Robot Types
                  <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border/30">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>Soft Robotics Educational Platform • Explore the Future of Flexible Machines</p>
        </div>
      </footer>
    </div>
  );
};

export default About;
