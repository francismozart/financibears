"use client";

import { cn } from "@/lib/utils";
import { 
  HomeIcon, 
  LineChartIcon, 
  ListIcon, 
  PlusIcon, 
  SettingsIcon, 
  CreditCardIcon,
  CalendarIcon,
  BarChartIcon
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

interface MainNavProps {
  className?: string;
}

export default function MainNav({ className }: MainNavProps) {
  const location = useLocation();
  
  const links = [
    {
      name: "Dashboard",
      href: "/",
      icon: <HomeIcon className="h-5 w-5" />,
    },
    {
      name: "Transactions",
      href: "/transactions",
      icon: <ListIcon className="h-5 w-5" />,
    },
    {
      name: "Add New",
      href: "/transactions/new",
      icon: <PlusIcon className="h-5 w-5" />,
    },
    {
      name: "Credit Cards",
      href: "/credit-cards",
      icon: <CreditCardIcon className="h-5 w-5" />,
    },
    {
      name: "Recurring",
      href: "/recurring",
      icon: <CalendarIcon className="h-5 w-5" />,
    },
    {
      name: "Monthly",
      href: "/monthly",
      icon: <BarChartIcon className="h-5 w-5" />,
    },
    {
      name: "Settings",
      href: "/settings",
      icon: <SettingsIcon className="h-5 w-5" />,
    },
  ];

  return (
    <nav className={cn("flex items-center space-x-4 lg:space-x-6", className)}>
      {links.map((link) => (
        <Link
          key={link.href}
          to={link.href}
          className={cn(
            "flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary",
            location.pathname === link.href
              ? "text-primary font-semibold"
              : "text-muted-foreground"
          )}
        >
          {link.icon}
          <span className="hidden md:block">{link.name}</span>
        </Link>
      ))}
    </nav>
  );
}