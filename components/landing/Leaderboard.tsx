import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal } from "lucide-react";

const TOP_FINDERS = [
    { rank: 1, name: "Rahul Sharma", itemsFound: 12, dept: "CSE", color: "text-yellow-500" },
    { rank: 2, name: "Priya Patel", itemsFound: 9, dept: "IT", color: "text-gray-400" },
    { rank: 3, name: "Ankit Verma", itemsFound: 7, dept: "ECE", color: "text-amber-700" },
    { rank: 4, name: "Sneha Gupta", itemsFound: 5, dept: "MBA", color: "text-blue-500" },
    { rank: 5, name: "Aditya Singh", itemsFound: 4, dept: "BBA", color: "text-blue-500" },
];

export function Leaderboard() {
    return (
        <Card className="h-full border-2 border-primary/10 shadow-lg bg-white/50 backdrop-blur-sm">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl font-bold text-primary">
                    <Trophy className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                    Campus Heroes
                </CardTitle>
                <p className="text-sm text-muted-foreground">Top finders this semester</p>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {TOP_FINDERS.map((finder) => (
                        <div key={finder.rank} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/50 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className={`font-bold w-6 text-center ${finder.rank <= 3 ? "text-lg" : "text-sm text-muted-foreground"}`}>
                                    {finder.rank}.
                                </div>
                                <Avatar className="h-9 w-9 border-2 border-white shadow-sm">
                                    <AvatarFallback className="bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-700 font-bold text-xs">
                                        {finder.name.charAt(0)}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold text-sm leading-none">{finder.name}</p>
                                    <p className="text-[10px] text-muted-foreground">{finder.dept}</p>
                                </div>
                            </div>
                            <Badge variant="secondary" className="font-mono bg-white/80">
                                {finder.itemsFound} found
                            </Badge>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
