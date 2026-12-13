"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import AdminKpiGrid from "@/components/admin/AdminKpiGrid";
import AdminStateCard from "@/components/admin/AdminStateCard";
import {
    AdminQuizService,
    type AdminSubQuizType,
} from "@/services/admin-service/quiz.service";
import { cn } from "@/lib/utils";
import {
    ArrowLeft,
    CalendarDays,
    ClipboardList,
    HelpCircle,
    ListChecks,
    Loader2,
    Tag,
    TrendingUp,
} from "lucide-react";
import QuizQuestionsPanel from "./QuizQuestionsPanel";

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

const countByDifficulty = (questions: AdminSubQuizType[]) => ({
    Easy: questions.filter((q) => q.difficulty === "Easy").length,
    Medium: questions.filter((q) => q.difficulty === "Medium").length,
    Hard: questions.filter((q) => q.difficulty === "Hard").length,
});

type QuizzesResponse = Awaited<
    ReturnType<typeof AdminQuizService.getOrganizationQuizzes>
>;
type QuestionsResponse = Awaited<
    ReturnType<typeof AdminQuizService.getQuizInQuizzes>
>;

const QuizDetailPage = () => {
    const params = useParams<{ slug: string; quizzes_id: string }>();
    const { slug, quizzes_id } = params;

    const [quizzesResponse, setQuizzesResponse] =
        useState<QuizzesResponse | null>(null);
    const [questionsResponse, setQuestionsResponse] =
        useState<QuestionsResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let active = true;
        Promise.all([
            AdminQuizService.getOrganizationQuizzes(slug),
            AdminQuizService.getQuizInQuizzes(quizzes_id),
        ])
            .then(([quizzesRes, questionsRes]) => {
                if (!active) return;
                setQuizzesResponse(quizzesRes);
                setQuestionsResponse(questionsRes);
            })
            .finally(() => {
                if (active) setIsLoading(false);
            });
        return () => {
            active = false;
        };
    }, [slug, quizzes_id]);

    if (isLoading || !quizzesResponse || !questionsResponse) {
        return (
            <div className="flex items-center gap-2 text-sm text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading quiz…
            </div>
        );
    }

    if (quizzesResponse.error) {
        return (
            <AdminStateCard
                tone="danger"
                title="Failed to load quiz"
                description={toLabelValue(quizzesResponse.message)}
            />
        );
    }

    if (questionsResponse.error) {
    return (
            <AdminStateCard
                tone="danger"
                title="Failed to load questions"
                description={toLabelValue(questionsResponse.message)}
            />
        );
    }

    const quiz = quizzesResponse.data.find((item) => item.id === quizzes_id);
    if (!quiz) {
        return (
            <AdminStateCard
                tone="warning"
                title="Quiz not found"
                description="This quiz does not exist or is no longer available for this organization."
                action={
                    <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/organization/${slug}/manage/quiz`}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to quizzes
                        </Link>
                    </Button>
                }
            />
        );
    }

    if (quiz.organizationId !== slug) {
        return (
            <AdminStateCard
                tone="danger"
                title="Quiz not available"
                description="This quiz does not belong to this organization."
            />
        );
    }

    const questions = questionsResponse.data;
    const difficultyCounts = countByDifficulty(questions);
    const titleText = toLabelValue(quiz.title);
    const descriptionText = toPreviewText(quiz.description);
    const questionCountMismatch = quiz.totalQuestions !== questions.length;

    return (
        <section className="space-y-4 pb-2" aria-labelledby="quiz-admin-title">
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <Button
                    variant="outline"
                    size="sm"
                    className="w-fit border-border/70 bg-background/60"
                    asChild
                >
                    <Link href={`/admin/organization/${slug}/manage/quiz`}>
                        <ArrowLeft className="mr-2 h-4 w-4" aria-hidden />
                        Back to quizzes
                    </Link>
                </Button>

                <AdminKpiGrid
                    items={[
                        {
                            label: "Questions",
                            value: questions.length,
                            icon: <ListChecks className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />,
                        },
                        {
                            label: "Attempts",
                            value: quiz.attempts,
                            icon: <TrendingUp className="h-3.5 w-3.5 text-fuchsia-400" aria-hidden />,
                        },
                        {
                            label: "Created",
                            value: toDateLabel(quiz.createdAt),
                            icon: <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />,
                        },
                        {
                            label: "Easy",
                            value: difficultyCounts.Easy,
                            icon: <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />,
                        },
                        {
                            label: "Medium",
                            value: difficultyCounts.Medium,
                            icon: <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden />,
                        },
                        {
                            label: "Hard",
                            value: difficultyCounts.Hard,
                            icon: <span className="h-2 w-2 rounded-full bg-red-400" aria-hidden />,
                        },
                    ]}
                />
            </div>

            <header className="space-y-2">
                <h1
                    id="quiz-admin-title"
                    className="text-balance text-xl font-semibold tracking-tight sm:text-2xl"
                >
                    {titleText}
                </h1>
                <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
                    {descriptionText}
                </p>
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Quiz classification">
                    <Badge
                        variant="secondary"
                        className="border border-violet-500/20 bg-violet-500/10 text-violet-200"
                    >
                        <HelpCircle className="mr-1 h-3.5 w-3.5" aria-hidden />
                        {questions.length}{" "}
                        {questions.length === 1 ? "question" : "questions"} loaded
                    </Badge>
                    <Badge variant="outline" className="border-border/70 bg-background/60 text-xs">
                        <Tag className="mr-1 h-3 w-3" aria-hidden />
                        {toLabelValue(quiz.category)}
                    </Badge>
                    <Badge variant="outline" className="border-border/70 bg-background/60 text-xs">
                        <TrendingUp className="mr-1 h-3 w-3" aria-hidden />
                        {quiz.attempts} {quiz.attempts === 1 ? "attempt" : "attempts"}
                    </Badge>
                </div>
            </header>


            <Separator className="bg-border/70" />

            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(200px,260px)] lg:items-start">
                <div className="min-w-0 space-y-4">
                    <section aria-labelledby="overview-heading" className="space-y-1.5">
                        <Card className="border-border/70 bg-background/40">
                            <CardHeader className="px-4 py-2">
                                <CardTitle className="text-sm">Quiz summary</CardTitle>
                                <CardDescription className="text-xs">
                                    High-level metrics for this assessment.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="px-4 pb-3">
                                <dl className="grid gap-2 text-xs sm:grid-cols-2">
                                    <div className="flex items-center justify-between gap-2 rounded-md border border-border/70 bg-muted/30 px-2.5 py-1.5">
                                        <dt className="inline-flex items-center gap-1 text-muted-foreground">
                                            <ListChecks className="h-3 w-3" />
                                            Listed questions
                                        </dt>
                                        <dd className="font-medium">{quiz.totalQuestions}</dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 rounded-md border border-border/70 bg-muted/30 px-2.5 py-1.5">
                                        <dt className="inline-flex items-center gap-1 text-muted-foreground">
                                            <ClipboardList className="h-3 w-3" />
                                            Loaded items
                                        </dt>
                                        <dd className="font-medium">{questions.length}</dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 rounded-md border border-border/70 bg-muted/30 px-2.5 py-1.5">
                                        <dt className="inline-flex items-center gap-1 text-muted-foreground">
                                            <TrendingUp className="h-3 w-3" />
                                            Total attempts
                                        </dt>
                                        <dd className="font-medium">{quiz.attempts}</dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 rounded-md border border-border/70 bg-muted/30 px-2.5 py-1.5">
                                        <dt className="inline-flex items-center gap-1 text-muted-foreground">
                                            <CalendarDays className="h-3 w-3" />
                                            Created
                                        </dt>
                                        <dd className="font-medium">{toDateLabel(quiz.createdAt)}</dd>
                                    </div>
                                </dl>
                            </CardContent>
                        </Card>
                    </section>

                    <QuizQuestionsPanel questions={questions} />
                </div>

                <aside
                    className="min-w-0 space-y-3 lg:sticky lg:top-4 lg:self-start"
                    aria-label="Record and identifiers"
                >
                    <Card className="border-border/70 bg-background/40">
                        <CardHeader className="px-4 py-2">
                            <CardTitle className="text-sm">Identifiers</CardTitle>
                            <CardDescription className="text-xs">Reference IDs for support and auditing.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-3 pt-0">
                            <dl className="space-y-2 text-xs">
                                <div className="flex flex-col gap-0.5">
                                    <dt className="text-muted-foreground">Quiz ID</dt>
                                    <dd>
                                        <code className="break-all rounded bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                                            {quiz.id}
                                        </code>
                                    </dd>
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    <dt className="text-muted-foreground">Organization ID</dt>
                                    <dd>
                                        <code className="break-all rounded bg-muted/50 px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                                            {quiz.organizationId}
                                        </code>
                                    </dd>
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    <dt className="text-muted-foreground">Category</dt>
                                    <dd className="font-medium">{toLabelValue(quiz.category)}</dd>
                                </div>
                            </dl>
                        </CardContent>
                    </Card>

                    <Card className="border-border/70 bg-background/40">
                        <CardHeader className="px-4 py-2">
                            <CardTitle className="text-sm">Difficulty mix</CardTitle>
                            <CardDescription className="text-xs">Breakdown of loaded questions.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-1.5 p-3 pt-0 text-xs">
                            {(["Easy", "Medium", "Hard"] as const).map((level) => {
                                const count = difficultyCounts[level];
                                const total = Math.max(questions.length, 1);
                                const percent = questions.length === 0 ? 0 : Math.round((count / total) * 100);
                                const barColor =
                                    level === "Easy"
                                        ? "bg-emerald-400"
                                        : level === "Medium"
                                            ? "bg-amber-400"
                                            : "bg-red-400";

                                return (
                                    <div key={level} className="space-y-0.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-muted-foreground">{level}</span>
                                            <span className="font-medium">
                                                {count} ({percent}%)
                                            </span>
                                        </div>
                                        <div className="h-1 overflow-hidden rounded-full bg-muted">
                                            <div
                                                className={cn("h-full rounded-full transition-all", barColor)}
                                                style={{ width: `${percent}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>
                </aside>
            </div>
        </section>
    );
};

export default QuizDetailPage;
