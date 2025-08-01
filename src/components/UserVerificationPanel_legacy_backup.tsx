import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, XCircle, Clock, Search, Filter, Eye, Mail, Phone, User } from "lucide-react";
import UserDetailsModal from "./UserDetailsModal";
import { useApiContext } from "@/contexts/ApiIntegrationContext";

const UserVerificationPanel = () => {
  const api = useApiContext();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filteredUsers, setFilteredUsers] = useState(api.users || []);

  // Update filtered users when API data changes or filters change
  useEffect(() => {
    let filtered = api.users || [];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.FullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(user => 
        (user.verificationStatus || user.status) === statusFilter
      );
    }

    setFilteredUsers(filtered);
  }, [api.users, searchTerm, statusFilter]);

  // Handle user verification
  const handleVerifyUser = async (userId: string) => {
    try {
      await api.verifyUser(userId);
      // Data will be refreshed automatically via the API context
    } catch (error) {
      console.error('Failed to verify user:', error);
    }
  };

  // Handle user rejection
  const handleRejectUser = async (userId: string) => {
    try {
      await api.updateUser(userId, { verificationStatus: 'rejected', status: 'rejected' });
      // Data will be refreshed automatically via the API context
    } catch (error) {
      console.error('Failed to reject user:', error);
    }
  };

  const handleViewDetails = (user: any) => {
    // Only set selected user if it's a valid object
    if (user && (user.id || user._id)) {
      setSelectedUser(user);
      setIsModalOpen(true);
    } else {
      console.warn('Invalid user object passed to handleViewDetails:', user);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Verified</Badge>;
      case "pending":
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const getOutlineColor = (status: string, hasTicket: boolean) => {
    if (status === "verified") return "border-green-500";
    if (status === "pending") return "border-yellow-500";
    if (status === "rejected") return "border-red-500";
    return "border-gray-300";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold gradient-text">User Verification</h1>
          <p className="text-muted-foreground">
            Manage facial recognition verification for event attendees
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="px-3 py-1">
            Total: {api.users?.length || 0}
          </Badge>
          <Badge className="bg-green-100 text-green-800 px-3 py-1">
            Verified: {api.users?.filter(u => (u.verificationStatus || u.status) === 'verified').length || 0}
          </Badge>
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 px-3 py-1">
            Pending: {api.users?.filter(u => (u.verificationStatus || u.status) === 'pending').length || 0}
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card className="card-enhanced">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, or username..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {api.loading.users && (
        <div className="text-center py-8">
          <div className="animate-pulse">Loading users...</div>
        </div>
      )}

      {/* Error State */}
      {api.errors.users && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-6">
            <p className="text-red-600">Error loading users: {api.errors.users}</p>
            <Button onClick={() => api.fetchUsers()} className="mt-2">
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Users Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredUsers.map((user) => {
          const status = user.verificationStatus || user.status || 'pending';
          const hasTicket = false; // This would come from registrations data
          
          return (
            <Card key={user.id} className="card-enhanced hover-lift">
              <CardContent className="p-6">
                {/* Header with name and status */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">
                      {user.FullName || user.username || 'Unknown User'}
                    </h3>
                    <div className="flex items-center space-x-2 mt-1">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{user.email}</span>
                    </div>
                  </div>
                  {getStatusBadge(status)}
                </div>

                {/* User Details */}
                <div className="space-y-3">
                  {/* Photo placeholder */}
                  <div className="flex justify-center">
                    <div className={`relative border-4 rounded-lg overflow-hidden ${getOutlineColor(status, hasTicket)} w-24 h-24`}>
                      <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                        <User className="h-8 w-8 text-gray-400" />
                      </div>
                      {status === "verified" && (
                        <div className="absolute top-1 right-1 bg-green-500 rounded-full p-1">
                          <CheckCircle className="h-3 w-3 text-white" />
                        </div>
                      )}
                      {status === "rejected" && (
                        <div className="absolute top-1 right-1 bg-red-500 rounded-full p-1">
                          <XCircle className="h-3 w-3 text-white" />
                        </div>
                      )}
                      {status === "pending" && (
                        <div className="absolute top-1 right-1 bg-yellow-500 rounded-full p-1">
                          <Clock className="h-3 w-3 text-white" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* User Info */}
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-gray-500">User ID</p>
                      <p className="font-mono text-xs">{user.id}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Username</p>
                      <p className="text-xs">{user.username}</p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex space-x-2 pt-4">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1" 
                    onClick={() => handleViewDetails(user)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  
                  {status === "pending" && (
                    <>
                      <Button 
                        size="sm" 
                        className="gradient-success text-white border-none hover-glow"
                        onClick={() => handleVerifyUser(user.id)}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Verify
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="sm"
                        onClick={() => handleRejectUser(user.id)}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </>
                  )}
                  
                  {status === "rejected" && (
                    <Button 
                      size="sm" 
                      className="gradient-success text-white border-none hover-glow"
                      onClick={() => handleVerifyUser(user.id)}
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Verify
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {!api.loading.users && filteredUsers.length === 0 && (
        <Card className="border-dashed border-2 border-gray-300">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <User className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No users found</h3>
            <p className="text-gray-500 text-center">
              {searchTerm || statusFilter !== "all" 
                ? "Try adjusting your search or filter criteria"
                : "No users have been registered yet"
              }
            </p>
          </CardContent>
        </Card>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedUser(null); // Clear the selected user
          }}
        />
      )}
    </div>
  );
};

export default UserVerificationPanel;
