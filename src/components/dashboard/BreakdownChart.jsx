import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, } from "../ui/card";
const PIE_COLORS = [
    "#2563eb",
    "#7c3aed",
    "#059669",
    "#d97706",
    "#dc2626",
    "#0891b2",
    "#4f46e5",
    "#64748b",
];
export function BreakdownChart({ title, description, data, variant, }) {
    const chartHeight = variant === "pie" ? 265 : 250;
    return (<Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (<div className="flex items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground" style={{ height: chartHeight }}>
            No data available
          </div>) : (<div style={{ height: chartHeight }}>
            <ResponsiveContainer width="100%" height="100%">
              {variant === "bar" ? (<BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid horizontal={false} stroke="hsl(var(--border))"/>
                  <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}/>
                  <YAxis type="category" dataKey="name" width={92} axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}/>
                  <Tooltip cursor={{ fill: "hsl(var(--muted))" }} contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid hsl(var(--border))",
                    background: "hsl(var(--card))",
                    fontSize: "12px",
                }}/>
                  <Bar dataKey="value" fill="#2563eb" radius={[0, 6, 6, 0]} barSize={18}/>
                </BarChart>) : (<PieChart>
                  <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="45%" innerRadius={58} outerRadius={86} paddingAngle={3} stroke="none">
                    {data.map((entry, index) => (<Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]}/>))}
                  </Pie>
                  <Tooltip contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid hsl(var(--border))",
                    background: "hsl(var(--card))",
                    fontSize: "12px",
                }}/>
                  <Legend verticalAlign="bottom" iconSize={8} wrapperStyle={{ fontSize: "11px" }}/>
                </PieChart>)}
            </ResponsiveContainer>
          </div>)}
      </CardContent>
    </Card>);
}
