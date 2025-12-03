// src/pages/StudentDashboard.tsx
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "@/utils/axios";
import { getStoredUser } from "@/utils/storage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/Card";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MessageSquare, Clock, CheckCircle } from "lucide-react";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // fetch student questions
  const loadQuestions = async () => {
    if (!user?.id) {
      setQuestions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`/questions/student/${user.id}`);
      // backend returns { questions: [...] }
      setQuestions(res.data.questions || []);
    } catch (err: any) {
      console.error("Failed to fetch student questions:", err);
      setError(err?.response?.data?.detail || "Failed to load questions");
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
    const t = setInterval(loadQuestions, 8000); // poll so dashboard updates after post
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // compute stats
  const totalAsked = questions.length;
  const pending = questions.filter((q) => q.status === "matched" || q.status === "pending").length;
  const completed = questions.filter((q) => q.status === "accepted" || q.status === "closed").length;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Welcome back, {user?.name ?? "Student"}! 👋</h1>
          <p className="text-muted-foreground">Ready to learn something new?</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-primary/5 to-secondary/5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Questions Asked</p>
                <p className="text-3xl font-bold">{totalAsked}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-primary" />
              </div>
            </div>
          </Card>

          <Card
            className="bg-gradient-to-br from-accent/5 to-secondary/5 cursor-pointer"
            onClick={() => navigate("/student/pending")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Pending</p>
                <p className="text-3xl font-bold">{pending}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                <Clock className="w-6 h-6 text-accent" />
              </div>
            </div>
          </Card>


          <Card
            className="bg-gradient-to-br from-secondary/5 to-primary/5 cursor-pointer"
            onClick={() => navigate("/student/completed")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Completed</p>
                <p className="text-3xl font-bold">{completed}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-secondary" />
              </div>
            </div>
          </Card>

        </div>

        <Card className="p-8 text-center">
          <MessageSquare className="w-16 h-16 mx-auto mb-4 text-primary" />
          <h2 className="text-2xl font-bold mb-2">Ask Your Next Question</h2>
          <p className="text-muted-foreground mb-6">Get matched with an expert mentor who can help you with your question</p>
          <Button onClick={() => navigate("/ask-question")} className="btn-gradient" size="lg">
            Ask a Question
          </Button>
        </Card>

        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-4">Your Questions</h2>

          {loading ? (
            <Card className="p-8 text-center">
              <p>Loading your questions…</p>
            </Card>
          ) : error ? (
            <Card className="p-8 text-center">
              <p className="text-destructive">{error}</p>
            </Card>
          ) : questions.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No questions yet. Ask your first question to get started!</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {questions.map((q) => (
                <Card key={q.id} className="p-6 flex items-start justify-between">
                  <div className="max-w-[75%]">
                    <p className="text-sm text-muted-foreground mb-1 capitalize">{q.subject}</p>
                    <p className="font-medium text-lg mb-2">{q.text}</p>
                    <p className="text-sm">
                      <strong>Keywords:</strong> {q.keywords}
                    </p>
                    <p className="text-sm mt-1">
                      <strong>Price:</strong> ₹{q.price}
                    </p>
                    <p className="text-sm mt-1">
                      <strong>Status:</strong> {q.status}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <Link to={`/question/${q.id}`}>
                      <Button variant="outline" size="sm">View</Button>
                    </Link>
                    {q.status === "matched" && (
                      <Button onClick={() => navigate(`/question/${q.id}`)} size="sm">Waiting</Button>
                    )}
                    {q.status === "accepted" && q.meeting_link && (
                      <a href={q.meeting_link} target="_blank" rel="noreferrer">
                        <Button size="sm">Join Meeting</Button>
                      </a>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default StudentDashboard;
