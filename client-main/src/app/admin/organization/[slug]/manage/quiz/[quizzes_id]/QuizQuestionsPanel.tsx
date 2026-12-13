"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { AdminSubQuizType } from "@/services/admin-service/quiz.service";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  HelpCircle,
  ListChecks,
  Search,
} from "lucide-react";

type DifficultyFilter = "all" | AdminSubQuizType["difficulty"];

const difficultyStyles: Record<
  AdminSubQuizType["difficulty"],
  { badge: string; dot: string }
> = {
  Easy: {
    badge: "border-emerald-500/25 bg-emerald-500/10 text-emerald-200",
    dot: "bg-emerald-400",
  },
  Medium: {
    badge: "border-amber-500/25 bg-amber-500/10 text-amber-200",
    dot: "bg-amber-400",
  },
  Hard: {
    badge: "border-red-500/25 bg-red-500/10 text-red-200",
    dot: "bg-red-400",
  },
};

const optionLabel = (index: number) => String.fromCharCode(65 + index);

type QuizQuestionsPanelProps = {
  questions: AdminSubQuizType[];
};

const QuizQuestionsPanel = ({ questions }: QuizQuestionsPanelProps) => {
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("all");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const sortedQuestions = useMemo(
    () => [...questions].sort((a, b) => a.order - b.order),
    [questions],
  );

  const filteredQuestions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return sortedQuestions.filter((item) => {
      const matchesDifficulty = difficulty === "all" || item.difficulty === difficulty;
      if (!matchesDifficulty) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const inQuestion = item.question.toLowerCase().includes(normalizedQuery);
      const inOptions = item.options.some((opt) =>
        opt.toLowerCase().includes(normalizedQuery),
      );
      return inQuestion || inOptions;
    });
  }, [sortedQuestions, query, difficulty]);

  const allFilteredExpanded =
    filteredQuestions.length > 0 &&
    filteredQuestions.every((item) => expandedIds.has(item.id));

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleExpandAll = () => {
    if (allFilteredExpanded) {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        filteredQuestions.forEach((item) => next.delete(item.id));
        return next;
      });
      return;
    }
    setExpandedIds((prev) => {
      const next = new Set(prev);
      filteredQuestions.forEach((item) => next.add(item.id));
      return next;
    });
  };

  if (questions.length === 0) {
    return (
      <Card className="border-border/70 bg-muted/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <HelpCircle className="h-4 w-4 text-muted-foreground" />
            No questions yet
          </CardTitle>
          <CardDescription>
            This quiz has no sub-questions attached. Questions added in the organization
            dashboard will appear here for review.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <section className="space-y-3" aria-labelledby="questions-heading">
      <div className="flex items-center justify-between gap-2">
        <h2 id="questions-heading" className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Question bank
        </h2>
        <Badge variant="outline" className="w-fit border-border/70 bg-background/60 text-[10px] px-1.5 py-0">
          <ListChecks className="mr-1 h-3 w-3" />
          {filteredQuestions.length}/{questions.length}
        </Badge>
      </div>

      <div className="flex flex-col gap-2 rounded-lg border border-border/70 bg-muted/20 p-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search questions or options…"
            className="border-border/70 bg-background/80 pl-9"
            aria-label="Search questions"
          />
        </div>

        <ToggleGroup
          type="single"
          value={difficulty}
          onValueChange={(value) => {
            if (value) {
              setDifficulty(value as DifficultyFilter);
            }
          }}
          className="flex flex-wrap justify-start gap-1"
          aria-label="Filter by difficulty"
        >
          <ToggleGroupItem value="all" className="border border-border/70 px-3 text-xs">
            All
          </ToggleGroupItem>
          <ToggleGroupItem value="Easy" className="border border-border/70 px-3 text-xs">
            Easy
          </ToggleGroupItem>
          <ToggleGroupItem value="Medium" className="border border-border/70 px-3 text-xs">
            Medium
          </ToggleGroupItem>
          <ToggleGroupItem value="Hard" className="border border-border/70 px-3 text-xs">
            Hard
          </ToggleGroupItem>
        </ToggleGroup>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="border-border/70 bg-background/60"
          onClick={toggleExpandAll}
          disabled={filteredQuestions.length === 0}
        >
          {allFilteredExpanded ? (
            <>
              <ChevronUp className="mr-1.5 h-4 w-4" />
              Collapse all
            </>
          ) : (
            <>
              <ChevronDown className="mr-1.5 h-4 w-4" />
              Expand all
            </>
          )}
        </Button>
      </div>

      {filteredQuestions.length === 0 ? (
        <Card className="border-border/70 bg-background/40">
          <CardContent className="py-6 text-center text-xs text-muted-foreground">
            No questions match your search or filter. Try clearing filters.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-2">
          {filteredQuestions.map((item, index) => {
            const isExpanded = expandedIds.has(item.id);
            const styles = difficultyStyles[item.difficulty];

            return (
              <li key={item.id}>
                <Card
                  className={cn(
                    "overflow-hidden border-border/70 bg-background/40 transition-colors",
                    isExpanded && "border-primary/30",
                  )}
                >
                  <button
                    type="button"
                    className="flex w-full items-start gap-2.5 p-3 text-left transition-colors hover:bg-muted/30"
                    onClick={() => toggleExpanded(item.id)}
                    aria-expanded={isExpanded}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-violet-500/25 bg-violet-500/10 text-xs font-semibold text-violet-200">
                      {item.order || index + 1}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="secondary"
                          className={cn("text-[10px] px-1.5 py-0", styles.badge)}
                        >
                          <span
                            className={cn("mr-1 inline-block h-1.5 w-1.5 rounded-full", styles.dot)}
                          />
                          {item.difficulty}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">
                          {item.options.length} opts
                        </span>
                      </div>
                      <p className="text-xs font-medium leading-5 text-foreground">
                        {item.question}
                      </p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    )}
                  </button>

                  {isExpanded ? (
                    <CardContent className="space-y-2 border-t border-border/70 bg-muted/10 pb-3 pt-0">
                      <ul className="space-y-1.5 pt-2" role="list" aria-label="Answer options">
                        {item.options.map((option, optionIndex) => {
                          const isCorrect = optionIndex === item.correctAnswer;
                          return (
                            <li
                              key={`${item.id}-${optionIndex}`}
                              className={cn(
                                "flex items-start gap-2 rounded-md border px-2.5 py-1.5 text-xs",
                                isCorrect
                                  ? "border-emerald-500/30 bg-emerald-500/10"
                                  : "border-border/70 bg-background/60",
                              )}
                            >
                              <span
                                className={cn(
                                  "flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-semibold",
                                  isCorrect
                                    ? "bg-emerald-500/20 text-emerald-200"
                                    : "bg-muted text-muted-foreground",
                                )}
                              >
                                {optionLabel(optionIndex)}
                              </span>
                              <span className="min-w-0 flex-1 leading-5">{option}</span>
                              {isCorrect ? (
                                <CheckCircle2
                                  className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                                  aria-label="Correct answer"
                                />
                              ) : (
                                <Circle className="h-3.5 w-3.5 shrink-0 text-muted-foreground/40" aria-hidden />
                              )}
                            </li>
                          );
                        })}
                      </ul>
                      <p className="text-[10px] text-muted-foreground">
                        Correct answer:{" "}
                        <span className="font-medium text-foreground">
                          {optionLabel(item.correctAnswer)} — {item.options[item.correctAnswer] ?? "Not set"}
                        </span>
                      </p>
                    </CardContent>
                  ) : null}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default QuizQuestionsPanel;
