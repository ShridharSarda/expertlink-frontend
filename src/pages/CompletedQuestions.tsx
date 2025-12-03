import { useEffect, useState } from "react";
import axios from "@/utils/axios";
import { getStoredUser } from "@/utils/storage";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/Card";

const CompletedQuestions = () => {
  const user = getStoredUser();
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const res = await axios.get(`/questions/student/${user.id}`);
    const completed = res.data.questions.filter(
      (q: any) => q.status === "accepted" || q.status === "closed"
    );
    setQuestions(completed);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="container mx-auto px-4 py-8 flex-1">
        <h1 className="text-3xl font-bold mb-6">Completed Sessions</h1>

        {loading ? (
          <Card className="p-6 text-center">Loading…</Card>
        ) : questions.length === 0 ? (
          <Card className="p-6 text-center">No completed sessions yet.</Card>
        ) : (
          <div className="space-y-4">
            {questions.map((q) => (
              <Card key={q.id} className="p-6">
                <p className="text-lg font-bold">{q.subject}</p>
                <p className="text-muted-foreground mb-2">{q.text}</p>
                <p><b>Price:</b> ₹{q.price}</p>
                <p><b>Status:</b> {q.status}</p>

                {q.meeting_link && (
                  <a 
                    href={q.meeting_link} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-primary underline mt-2 inline-block"
                  >
                    View Meeting Recording
                  </a>
                )}
              </Card>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default CompletedQuestions;
