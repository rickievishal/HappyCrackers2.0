import "./globals.css";
import StoreProvider from "./StoreProvider";

export const metadata = {
  title: "HappyCrackers",
  description: "Happy Crackers store",
};
export default function RootLayout({ children }) {
  
  return (
    <html lang="en"> 
      <body
        className="h-screen w-full relative antialiased tracking-[-1px]"
      >
        
          <StoreProvider>{children}</StoreProvider>
        
      </body>
      
    </html>
  );
}
