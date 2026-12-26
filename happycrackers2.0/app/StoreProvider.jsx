"use client"
import { Provider } from "react-redux";
import { store } from "@/lib/reduxStore/store";
import { usePathname } from "next/navigation";
import { Header } from "./Header";
import Footer from "./Footer";
import { AuthProvider } from "@/lib/auth-context";

const StoreProvider = ({ children }) => {
  const pathname = usePathname();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <Provider store={store}>
      {isAdminRoute ? (
        <>{children}</>
      ) : (
        <AuthProvider>
          <main className="mt-[40px]">
            <Header />
            {children}
            <Footer />
          </main>
        </AuthProvider>
      )}
    </Provider>
  );
};

export default StoreProvider;
