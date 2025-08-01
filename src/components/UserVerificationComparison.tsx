import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UserVerificationPanel from "@/components/UserVerificationPanel_new";
import UserVerificationPanelRedesigned from "@/components/UserVerificationPanelRedesigned";
import { RefreshCw, Layout, LayoutGrid } from "lucide-react";

const UserVerificationComparison = () => {
  const [currentView, setCurrentView] = useState<'old' | 'new'>('new');

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Layout className="h-5 w-5" />
            <span>User Verification UI Comparison</span>
          </CardTitle>
          <CardDescription>
            Compare the old design with the new redesigned interface
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <Button 
              variant={currentView === 'new' ? 'default' : 'outline'}
              onClick={() => setCurrentView('new')}
              className="flex items-center space-x-2"
            >
              <LayoutGrid className="h-4 w-4" />
              <span>New Design (Cards + Table)</span>
            </Button>
            <Button 
              variant={currentView === 'old' ? 'default' : 'outline'}
              onClick={() => setCurrentView('old')}
              className="flex items-center space-x-2"
            >
              <Layout className="h-4 w-4" />
              <span>Old Design (Grid Only)</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Design Features */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className={currentView === 'new' ? 'border-green-300 bg-green-50' : ''}>
          <CardHeader>
            <CardTitle className="text-green-600">✨ New Design Features</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center space-x-2">
              <Badge className="bg-green-100 text-green-800">Pending Cards</Badge>
              <span className="text-sm">Pending verifications displayed as prominent cards</span>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className="bg-blue-100 text-blue-800">Complete Table</Badge>
              <span className="text-sm">All users shown in a comprehensive table</span>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className="bg-purple-100 text-purple-800">Better UX</Badge>
              <span className="text-sm">Prioritizes pending actions at the top</span>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className="bg-orange-100 text-orange-800">Quick Actions</Badge>
              <span className="text-sm">Approve/Reject buttons prominently displayed</span>
            </div>
          </CardContent>
        </Card>

        <Card className={currentView === 'old' ? 'border-blue-300 bg-blue-50' : ''}>
          <CardHeader>
            <CardTitle className="text-blue-600">📋 Old Design Features</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center space-x-2">
              <Badge className="bg-blue-100 text-blue-800">Grid Layout</Badge>
              <span className="text-sm">All users displayed in a uniform grid</span>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className="bg-gray-100 text-gray-800">Equal Priority</Badge>
              <span className="text-sm">All verification statuses treated equally</span>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className="bg-yellow-100 text-yellow-800">Filters</Badge>
              <span className="text-sm">Requires filtering to see pending users</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content */}
      <Tabs value={currentView} onValueChange={(value) => setCurrentView(value as 'old' | 'new')}>
        <TabsList>
          <TabsTrigger value="new">New Redesigned UI</TabsTrigger>
          <TabsTrigger value="old">Original UI</TabsTrigger>
        </TabsList>
        
        <TabsContent value="new" className="mt-6">
          <UserVerificationPanelRedesigned />
        </TabsContent>
        
        <TabsContent value="old" className="mt-6">
          <UserVerificationPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserVerificationComparison;
