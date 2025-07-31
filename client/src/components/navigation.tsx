import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Building2, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navigation() {
  const { isAuthenticated, user } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location === path;

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <Building2 className="h-8 w-8 text-primary-blue" />
              <h1 className="text-2xl font-bold text-primary-blue">PremierRealtyHub</h1>
            </Link>
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-8">
                <Link 
                  href="/properties" 
                  className={`px-3 py-2 text-sm font-medium transition ${
                    isActive('/properties') 
                      ? 'text-primary-blue' 
                      : 'text-dark-gray hover:text-primary-blue'
                  }`}
                >
                  Properties
                </Link>
                <Link 
                  href="/agents" 
                  className={`px-3 py-2 text-sm font-medium transition ${
                    isActive('/agents') 
                      ? 'text-primary-blue' 
                      : 'text-dark-gray hover:text-primary-blue'
                  }`}
                >
                  Agents
                </Link>
                {isAuthenticated && (
                  <Link 
                    href="/dashboard" 
                    className={`px-3 py-2 text-sm font-medium transition ${
                      isActive('/dashboard') 
                        ? 'text-primary-blue' 
                        : 'text-dark-gray hover:text-primary-blue'
                    }`}
                  >
                    Dashboard
                  </Link>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-dark-gray hidden sm:block">
                  Welcome, {user?.firstName || user?.email}
                </span>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => window.location.href = '/api/logout'}
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => window.location.href = '/api/login'}
                >
                  Sign In
                </Button>
                <Button 
                  size="sm"
                  className="btn-primary"
                  onClick={() => window.location.href = '/api/login'}
                >
                  Join
                </Button>
              </>
            )}
            
            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
        
        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-gray-200">
              <Link
                href="/properties"
                className="block px-3 py-2 text-base font-medium text-dark-gray hover:text-primary-blue"
                onClick={() => setMobileMenuOpen(false)}
              >
                Properties
              </Link>
              <Link
                href="/agents"
                className="block px-3 py-2 text-base font-medium text-dark-gray hover:text-primary-blue"
                onClick={() => setMobileMenuOpen(false)}
              >
                Agents
              </Link>
              {isAuthenticated && (
                <Link
                  href="/dashboard"
                  className="block px-3 py-2 text-base font-medium text-dark-gray hover:text-primary-blue"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
