// src/pages/MentorDashboard.tsx
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "@/utils/axios";
import { getStoredUser } from "@/utils/storage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/Card";
import { Footer } from "@/components/Footer";

import {
  Home,
  MessageSquare,
  DollarSign,
  Settings,
  LogOut,
  Menu,
  X,
  GraduationCap,
} from "lucide-react";

const MentorDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getStoredUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // pending questions state
  const [pendingQuestions, setPendingQuestions] = useState<any[]>([]);
  const [loadingPending, setLoadingPending] = useState<boolean>(true);
  const [errorPending, setErrorPending] = useState<string | null>(null);

  const menuItems = [
    { icon: Home, label: "Home", path: "/mentor/dashboard" },
    { icon: MessageSquare, label: "Pending Questions", path: "/mentor/questions" },
    { icon: DollarSign, label: "Earnings", path: "/mentor/earnings" },
    { icon: Settings, label: "Settings", path: "/settings" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // fetch pending questions for this mentor
  useEffect(() => {
    if (!user || !user.id) {
      setPendingQuestions([]);
      setLoadingPending(false);
      return;
    }

    let cancelled = false;

    const loadPending = async () => {
      setLoadingPending(true);
      setErrorPending(null);
      try {
        const res = await axios.get(`/questions/for_mentor/${user.id}`);
        if (!cancelled) {
          const pending = res?.data?.pending ?? [];
          setPendingQuestions(pending);
        }
      } catch (err: any) {
        console.error("Error loading pending questions:", err);
        if (!cancelled) {
          setErrorPending("Failed to load pending questions");
          setPendingQuestions([]);
        }
      } finally {
        if (!cancelled) setLoadingPending(false);
      }
    };

    loadPending();
    const timer = setInterval(loadPending, 10000); // poll every 10s

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [user?.id]);

  // helper for displaying simple stats from stored user object
  const renderStat = (title: string, value: string | number) => (
    <Card className="bg-gradient-to-br from-primary/5 to-secondary/5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{title}</p>
          <p className="text-3xl font-bold">{value}</p>
        </div>
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
          <DollarSign className="w-6 h-6 text-primary" />
        </div>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Mobile Header */}
      <div className="lg:hidden bg-card border-b border-border sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold">ExpertLink</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside
          className={`
            fixed lg:sticky top-0 left-0 h-screen w-64 bg-card border-r border-border
            transition-transform duration-200 z-40
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          `}
        >
          <div className="p-6 border-b border-border hidden lg:block">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">ExpertLink</span>
            </div>
          </div>

          <div className="p-6 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center">
                <span className="text-lg font-bold text-primary-foreground">
                  {user?.name?.charAt(0) ?? "?"}
                </span>
              </div>
              <div>
                <p className="font-medium">{user?.name ?? "Mentor"}</p>
                <p className="text-sm text-muted-foreground capitalize">{user?.role ?? "mentor"}</p>
              </div>
            </div>
          </div>

          <nav className="p-4 flex-1">
            <div className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                      ${isActive ? "bg-primary text-primary-foreground font-medium" : "hover:bg-muted"}
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className="p-4 border-t border-border">
            <Button variant="ghost" className="w-full justify-start gap-3" onClick={handleLogout}>
              <LogOut className="w-5 h-5" />
              Logout
            </Button>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

        {/* Main Content */}
        <main className="flex-1 flex flex-col">
          <div className="flex-1 container mx-auto px-4 py-8">
            <div className="mb-8">
              <h1 className="text-4xl font-bold mb-2">Welcome, {user?.name ?? "Mentor"}! 👋</h1>
              <p className="text-muted-foreground">Ready to help students learn?</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {renderStat("Total Earnings", user?.balance ? `₹${user.balance}` : "₹0")}
              {renderStat("Questions Solved", user?.solved_count ?? 0)}
              {renderStat("Pending", pendingQuestions.length)}
            </div>

            <div>
              <h2 className="text-2xl font-bold mb-4">Pending Questions</h2>

              {loadingPending ? (
                <Card className="p-8 text-center">
                  <p>Loading pending questions…</p>
                </Card>
              ) : errorPending ? (
                <Card className="p-8 text-center">
                  <p className="text-destructive">{errorPending}</p>
                </Card>
              ) : pendingQuestions.length === 0 ? (
                <Card className="p-8 text-center">
                  <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No pending questions at the moment. Check back later!</p>
                </Card>
              ) : (
                <div className="space-y-4">
                  {pendingQuestions.map((q) => (
                    <Card key={q.id} className="p-6 flex items-start justify-between">
                      <div className="max-w-[70%]">
                        <p className="text-sm text-muted-foreground mb-1 capitalize">{q.subject}</p>
                        <p className="font-medium text-lg mb-2">{q.text}</p>
                        <p className="text-sm">
                          <strong>Keywords:</strong> {q.keywords}
                        </p>
                        <p className="text-sm mt-1">
                          <strong>Price:</strong> ₹{q.price}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <Link to={`/mentor/question/${q.id}`}>
                          <Button variant="outline" size="sm">View</Button>
                        </Link>
                        <Button variant="default" size="sm" onClick={() => navigate(`/mentor/question/${q.id}`)}>
                          Accept / Open
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>

          <Footer />
        </main>
      </div>
    </div>
  );
};

export default MentorDashboard;
