import React from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../../components/BrandLogo';
import IconBurst from '../../components/IconBurst';

const Welcome: React.FC = () => {
  return (
    <div className="min-h-screen relative overflow-hidden bg-background text-foreground font-sans flex flex-col items-center justify-center p-6">
      <IconBurst />
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-card rounded-full opacity-50 blur-3xl animate-pulse"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-primary/20 rounded-full opacity-50 blur-3xl animate-pulse delay-1000"></div>

      <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center">
        {/* Illustration Area */}
        <div className="w-64 h-64 bg-card rounded-full flex items-center justify-center mb-8 relative shadow-xl ring-4 ring-white/50">
           <BrandLogo className="h-32 w-auto text-primary drop-shadow-sm" />
           {/* Pop Accents */}
           <div className="absolute top-4 right-8 w-6 h-6 bg-pop-yellow rounded-full animate-bounce"></div>
           <div className="absolute bottom-8 left-6 w-8 h-8 bg-accent rounded-full animate-bounce delay-700"></div>
        </div>

        <h1 className="text-4xl font-bold mb-4 text-primary tracking-tight">
          Easy grocery &lt;br/&gt; in a single click
        </h1>
        
        <p className="text-muted-foreground mb-10 max-w-xs text-lg">
          Riduci gli sprechi, organizza la dispensa e ricevi promemoria intelligenti.
        </p>

        <div className="w-full space-y-4">
          <Link 
            to="/login" 
            className="block w-full py-4 bg-primary text-primary-foreground text-xl font-bold rounded-full shadow-lg hover:opacity-90 transition-transform hover:scale-105 active:scale-95"
          >
            Get started
          </Link>
          
          <Link 
            to="/register" 
            className="block w-full py-4 bg-white border-2 border-primary text-primary text-xl font-bold rounded-full hover:bg-primary/5 transition-colors"
          >
            Create account
          </Link>
        </div>
        
        {/* Pagination dots decoration */}
        <div className="flex space-x-2 mt-12">
            <div className="w-3 h-3 rounded-full bg-primary"></div>
            <div className="w-3 h-3 rounded-full bg-muted-foreground/30"></div>
            <div className="w-3 h-3 rounded-full bg-muted-foreground/30"></div>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
