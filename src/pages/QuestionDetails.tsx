// src/pages/QuestionDetails.tsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "@/utils/axios";
import { getStoredUser } from "@/utils/storage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/Card";
import { Loader } from "@/components/Loader";
import { toast } from "sonner";

const QuestionDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = getStoredUser();

  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState<any | null>(null);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError("No question id provided");
      setLoading(false);
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(`/questions/${id}`);
        if (!cancelled) setQuestion(res.data);
      } catch (err: any) {
        console.error("Failed to load question:", err);
        if (!cancelled) {
          setError(err?.response?.data?.detail || "Failed to load question");
          setQuestion(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleAccept = async () => {
    if (!user || !user.id) {
      toast.error("Please login as mentor to accept");
      navigate("/login");
      return;
    }
    if (user.role !== "mentor") {
      toast.error("Only mentors can accept questions");
      return;
    }

    if (!question) return;
    setAccepting(true);
    try {
      const res = await axios.post("/questions/accept", {
        question_id: question.id,
        mentor_id: Number(user.id),
      });

      toast.success("Question accepted");
      // Update local view with accepted state
      setQuestion((q: any) => ({
        ...q,
        accepted_mentor: Number(user.id),
        meeting_link: res.data.meeting_link,
        status: "accepted",
      }));

      // Optionally update stored user balance & solved_count
      try {
        const stored = localStorage.getItem("user");
        if (stored) {
          const parsed = JSON.parse(stored);
          parsed.balance = res.data.mentor_balance ?? parsed.balance;
          parsed.solved_count = res.data.solved_count ?? parsed.solved_count;
          localStorage.setItem("user", JSON.stringify(parsed));
        }
      } catch (e) {
        // ignore storage update errors
      }
    } catch (err: any) {
      console.error("Accept failed:", err);
      const msg = err?.response?.data?.detail || err?.message || "Failed to accept";
      toast.error(msg);
    } finally {
      setAccepting(false);
    }
  };

  if (loading) return <Loader text="Loading question..." />;

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Card className="p-6 text-center">
          <h2 className="text-lg font-bold mb-2">Error</h2>
          <p className="text-destructive">{error}</p>
          <div className="mt-4">
            <Button onClick={() => navigate(-1)}>Go Back</Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="container mx-auto p-6">
        <Card className="p-6 text-center">
          <p>Question not found.</p>
          <div className="mt-4">
            <Button onClick={() => navigate(-1)}>Go Back</Button>
          </div>
        </Card>
      </div>
    );
  }

  const isMentor = user?.role === "mentor";
  const isStudent = user?.role === "student";
  const acceptedBy = question.accepted_mentor;

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Question Details</h1>

      <Card className="p-6 mb-6">
        <p className="text-lg mb-3">{question.text}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Subject</p>
            <p className="font-medium">{question.subject}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Keywords</p>
            <p className="font-medium">{question.keywords || "—"}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Price</p>
            <p className="font-medium">₹{question.price ?? 0}</p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-sm text-muted-foreground">Status</p>
          <p className="font-medium capitalize">{question.status ?? "unknown"}</p>
        </div>
      </Card>

      {/* Mentor actions */}
      {isMentor && (
        <div className="mb-6">
          {question.status === "matched" && !acceptedBy ? (
            <div className="flex gap-3">
              <Button onClick={handleAccept} disabled={accepting}>
                {accepting ? "Accepting…" : "Accept Question"}
              </Button>
              <Button variant="ghost" onClick={() => navigate(-1)}>
                Cancel
              </Button>
            </div>
          ) : question.status === "accepted" && acceptedBy ? (
            <Card className="p-4">
              <p className="font-medium mb-2">You accepted this question</p>
              {question.meeting_link ? (
                <a href={question.meeting_link} target="_blank" rel="noreferrer">
                  <Button>Join Meeting</Button>
                </a>
              ) : (
                <p className="text-sm text-muted-foreground">Meeting link not available</p>
              )}
            </Card>
          ) : (
            <Card className="p-4">
              <p className="text-muted-foreground">This question is not available to accept.</p>
            </Card>
          )}
        </div>
      )}

      {/* Student view */}
       {/* Student view */}
      {isStudent && (
        <div className="mb-6">
          {question.status === "accepted" && (question.meeting_link || acceptedBy) ? (
            <Card className="p-4">
              <p className="font-medium mb-2">
                {question.mentor?.name
                  ? <>Accepted by <strong>{question.mentor.name}</strong></>
                  : <>A mentor has accepted your question</>}
              </p>

              {question.mentor?.subjects && question.mentor.subjects.length > 0 && (
                <p className="text-sm mb-3 text-muted-foreground">
                  Mentor subjects: { (Array.isArray(question.mentor.subjects) ? question.mentor.subjects.join(", ") : String(question.mentor.subjects)) }
                </p>
              )}

              {question.meeting_link ? (
                <a href={question.meeting_link} target="_blank" rel="noreferrer">
                  <Button>Join Meeting</Button>
                </a>
              ) : (
                <p className="text-sm text-muted-foreground">Meeting link not available yet.</p>
              )}
            </Card>
          ) : (
            <Card className="p-4">
              <p className="text-muted-foreground">
                Your question is currently <strong>{question.status}</strong>. You'll be notified when a mentor accepts.
              </p>
            </Card>
          )}
        </div>
      )}


      <div>
        <Button variant="ghost" onClick={() => navigate(-1)}>Back</Button>
      </div>
    </div>
  );
};

export default QuestionDetails;
