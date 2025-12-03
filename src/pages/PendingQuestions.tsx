import { useEffect, useState } from "react";
import axios from "@/utils/axios";
import { getStoredUser } from "@/utils/storage";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/Card";

const PendingQuestions = () => {
  const user = getStoredUser();
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const res = await axios.get(`/questions/student/${user.id}`);

    const pending = res.data.questions.filter(
      (q: any) => q.status === "matched" || q.status === "pending"
    );

    setQuestions(pending);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="container mx-auto px-4 py-8 flex-1">
        <h1 className="text-3xl font-bold mb-6">Pending Questions</h1>

        {loading ? (
          <Card className="p-6 text-center">Loading…</Card>
        ) : questions.length === 0 ? (
          <Card className="p-6 text-center">No pending questions.</Card>
        ) : (
          <div className="space-y-4">
            {questions.map((q) => (
              <Card key={q.id} className="p-6">
                <p className="text-lg font-bold">{q.subject}</p>
                <p className="text-muted-foreground mb-2">{q.text}</p>
                <p><b>Keywords:</b> {q.keywords}</p>
                <p><b>Price:</b> ₹{q.price}</p>
                <p><b>Status:</b> {q.status}</p>

                <a
                  href={`/question/${q.id}`}
                  className="text-primary underline mt-2 inline-block"
                >
                  View Question
                </a>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default PendingQuestions;
