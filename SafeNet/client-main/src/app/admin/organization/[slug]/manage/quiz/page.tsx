"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import AdminKpiGrid from "@/components/admin/AdminKpiGrid";
import AdminStateCard from "@/components/admin/AdminStateCard";
import { AdminQuizService } from "@/services/admin-service/quiz.service";
import {
  ArrowRight,
  Brain,
  CalendarDays,
  ClipboardList,
  HelpCircle,
  ListChecks,
  Loader2,
  Tag,
  TrendingUp,
} from "lucide-react";

const toLabelValue = (value?: string | null) => {
  if (!value || value.trim().length === 0) {
    return "Not provided";
  }
  return value;
};

const toDateLabel = (value: Date | string) => {
  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }
  return new Intl.DateTimeFormat("en-LK", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(parsedDate);
};

const toPreviewText = (value?: string | null) => {
  if (!value || value.trim().length === 0) {
    return "No description provided.";
  }
  return value;
};

type QuizzesResponse = Awaited<
  ReturnType<typeof AdminQuizService.getOrganizationQuizzes>
>;

const QuizPage = () => {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [quizzesResponse, setQuizzesResponse] = useState<QuizzesResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    AdminQuizService.getOrganizationQuizzes(slug)
      .then((res) => {
        if (active) setQuizzesResponse(res);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading quizzes…
      </div>
    );
  }

  if (!quizzesResponse || quizzesResponse.error) {
    return (
      <AdminStateCard
        tone="danger"
        title="Failed to load quizzes"
        description={toLabelValue(quizzesResponse?.message)}
      />
    );
  }

  const quizzes = quizzesResponse.data;
  const totalQuestions = quizzes.reduce((sum, quiz) => sum + quiz.totalQuestions, 0);
  const totalAttempts = quizzes.reduce((sum, quiz) => sum + quiz.attempts, 0);
  const categoryCount = new Set(
    quizzes.map((quiz) => quiz.category?.trim()).filter(Boolean),
  ).size;

  return (
    <section className="space-y-3">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Quizzes
          </h2>
          <p className="text-xs text-muted-foreground">
            Review assessments published for this organization.
          </p>
        </div>

        <AdminKpiGrid
          items={[
            {
              label: "Quizzes",
              value: quizzes.length,
              icon: <Brain className="h-3.5 w-3.5 text-violet-400" />,
            },
            {
              label: "Questions",
              value: totalQuestions,
              icon: <ListChecks className="h-3.5 w-3.5 text-muted-foreground" />,
            },
            {
              label: "Attempts",
              value: totalAttempts,
              icon: <TrendingUp className="h-3.5 w-3.5 text-fuchsia-400" />,
            },
            {
              label: "Categories",
              value: categoryCount,
              icon: <Tag className="h-3.5 w-3.5 text-cyan-400" />,
            },
          ]}
        />
      </header>

      <Card className="border-0 p-0 shadow-none">
        <CardContent className="p-0">
          {quizzes.length === 0 ? (
            <AdminStateCard
              title="No quizzes found"
              description="This organization has not published any quizzes yet. Quizzes created in the organization dashboard will appear here."
              icon={<ClipboardList className="h-4 w-4 text-muted-foreground" />}
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {quizzes.map((quiz) => (
                <Link
                  key={quiz.id}
                  href={`/admin/organization/${slug}/manage/quiz/${quiz.id}`}
                  className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Card className="group relative h-full cursor-pointer overflow-hidden border-border/70 bg-linear-to-b from-card via-card to-card/70 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-violet-500/70 via-fuchsia-400/70 to-cyan-400/70 opacity-70" />
                    <CardHeader className="space-y-1.5 pb-2 pt-3 px-3">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="line-clamp-2 text-sm leading-5 group-hover:text-primary">
                          {toLabelValue(quiz.title)}
                        </CardTitle>
                        <Badge
                          variant="secondary"
                          className="shrink-0 border border-violet-500/20 bg-violet-500/10 text-violet-200 text-[10px] px-1.5 py-0"
                        >
                          <HelpCircle className="mr-0.5 h-3 w-3" />
                          {quiz.totalQuestions}q
                        </Badge>
                      </div>
                      <CardDescription className="line-clamp-2 text-xs leading-4 text-muted-foreground/90">
                        {toPreviewText(quiz.description)}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 pb-3 px-3 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className="border-border/70 bg-background/60 text-[10px] px-1.5 py-0"
                        >
                          <Tag className="mr-0.5 h-2.5 w-2.5" />
                          {toLabelValue(quiz.category)}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="border-border/70 bg-background/60 text-[10px] px-1.5 py-0"
                        >
                          <TrendingUp className="mr-0.5 h-2.5 w-2.5" />
                          {quiz.attempts} attempts
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <ListChecks className="h-3 w-3" />
                          {quiz.totalQuestions} questions
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3 w-3" />
                          {toDateLabel(quiz.createdAt)}
                        </span>
                      </div>
                      <div className="flex w-full items-center justify-between rounded-md border border-border/70 bg-background/60 px-2.5 py-1.5 text-xs font-medium transition-colors group-hover:bg-background">
                        View quiz details
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
};

export default QuizPage;
