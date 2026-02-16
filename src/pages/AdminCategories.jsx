import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, Car, Bike, Loader2, FolderTree, ChevronRight, GripVertical, Check } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AutoCapitalizeInput from '@/components/admin/AutoCapitalizeInput';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import AdminLayout from '@/components/admin/AdminLayout';

const iconOptions = ['Disc', 'Battery', 'Cog', 'Wind', 'Lightbulb', 'Droplet', 'ThermometerSun', 'Car', 'Radio', 'Wrench', 'Shield', 'Gauge', 'Snowflake', 'Sparkles', 'Luggage', 'Tag'];

export default function AdminCategories() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [filterVehicleType, setFilterVehicleType] = useState('all');
  const [orderedCategories, setOrderedCategories] = useState([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    icon: 'Cog',
    vehicle_type: 'car',
    parent_id: '',
    display_order: 0,
  });

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: () => base44.entities.Category.list(),
  });

  useEffect(() => {
    const filteredCategories = categories.filter(c => 
      filterVehicleType === 'all' || c.vehicle_type === filterVehicleType
    );
    const parentCats = filteredCategories.filter(c => !c.parent_id).sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    setOrderedCategories(parentCats);
  }, [categories, filterVehicleType]);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasChanges]);

  const saveReorderMutation = useMutation({
    mutationFn: async (itemsToUpdate) => {
      return Promise.all(
        itemsToUpdate.map(item => base44.entities.Category.update(item.id, { display_order: item.display_order }))
      );
    },
    onSuccess: () => {
      setHasChanges(false);
      toast.success('Order saved successfully!');
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
    },
  });

  const saveMutation = useMutation({
    mutationFn: (data) => {
      if (editingCategory) {
        return base44.entities.Category.update(editingCategory.id, data);
      }
      return base44.entities.Category.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setShowDialog(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Category.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setDeleteId(null);
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      icon: 'Cog',
      vehicle_type: 'car',
      parent_id: '',
      display_order: 0,
    });
    setEditingCategory(null);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      icon: category.icon || 'Cog',
      vehicle_type: category.vehicle_type,
      parent_id: category.parent_id || '',
      display_order: category.display_order || 0,
    });
    setShowDialog(true);
  };

  const handleSubmit = () => {
    const dataToSave = {
      ...formData,
      display_order: parseInt(formData.display_order) || 0,
      parent_id: formData.parent_id || undefined,
    };
    saveMutation.mutate(dataToSave);
  };

  const handleDragEnd = (result) => {
    const { source, destination } = result;
    if (!destination || (source.index === destination.index)) return;

    const items = Array.from(orderedCategories);
    const [reorderedItem] = items.splice(source.index, 1);
    items.splice(destination.index, 0, reorderedItem);

    const updated = items.map((cat, idx) => ({ ...cat, display_order: idx }));
    setOrderedCategories(updated);
    setHasChanges(true);
  };

  const handleSaveOrder = () => {
    const itemsToUpdate = orderedCategories.map((cat, idx) => ({
      id: cat.id,
      display_order: idx,
    }));
    saveReorderMutation.mutate(itemsToUpdate);
  };

  const handleNavigateWithCheck = (path) => {
    if (hasChanges) {
      setPendingNavigation(path);
      setShowUnsavedModal(true);
    } else {
      navigate(path);
    }
  };

  const handleConfirmDiscard = () => {
    setShowUnsavedModal(false);
    setHasChanges(false);
    if (pendingNavigation) {
      navigate(pendingNavigation);
    }
  };

  return (
    <AdminLayout currentPage="AdminCategories">
      <header className="bg-white border-b border-gray-200 p-6 lg:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-[#1A1A1A]">Categories</h1>
            <p className="text-[#6B6B6B] text-sm mt-1">Organize your product catalog</p>
          </div>
          <Button onClick={() => setShowDialog(true)} className="bg-[#003A70] hover:bg-[#002855]">
            <Plus className="w-4 h-4 mr-2" />
            Add Category
          </Button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6">
        {/* Filter */}
        <div className="bg-white rounded-xl p-4 mb-6 shadow-sm">
          <Select value={filterVehicleType} onValueChange={setFilterVehicleType}>
            <SelectTrigger className="w-full md:w-64 h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Vehicle Types</SelectItem>
              <SelectItem value="car">Car</SelectItem>
              <SelectItem value="bike">Bike</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[#1A1A1A] flex items-center gap-2">
                <FolderTree className="w-5 h-5" />
                Main Categories ({orderedCategories.length})
              </h2>
              {hasChanges && (
                <Button onClick={handleSaveOrder} disabled={saveReorderMutation.isPending} className="bg-green-600 hover:bg-green-700">
                  <Check className="w-4 h-4 mr-2" />
                  {saveReorderMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              )}
            </div>
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="categories">
                {(provided, snapshot) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${snapshot.isDraggingOver ? 'bg-blue-50 p-4 rounded-lg' : ''}`}
                  >
                    {orderedCategories.map((category, index) => (
                      <Draggable key={category.id} draggableId={category.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`bg-white rounded-xl p-4 border border-gray-200 transition-shadow ${snapshot.isDragging ? 'shadow-lg rotate-2' : 'hover:shadow-md'}`}
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3 flex-1">
                                <div {...provided.dragHandleProps} className="cursor-grab active:cursor-grabbing">
                                  <GripVertical className="w-5 h-5 text-[#6B6B6B] hover:text-[#003A70]" />
                                </div>
                                <div className="w-10 h-10 rounded-lg bg-[#003A70]/10 flex items-center justify-center">
                                  <FolderTree className="w-5 h-5 text-[#003A70]" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-semibold text-[#1A1A1A] truncate">{category.name}</h3>
                                  <p className="text-xs text-[#6B6B6B]">{category.slug}</p>
                                </div>
                              </div>
                              <Badge variant="outline" className="capitalize ml-2 shrink-0">
                                {category.vehicle_type === 'car' ? <Car className="w-3 h-3 mr-1" /> : <Bike className="w-3 h-3 mr-1" />}
                                {category.vehicle_type}
                              </Badge>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                onClick={() => navigate(createPageUrl('AdminSubCategories') + `?parentId=${category.id}`)} 
                                className="flex-1 h-9"
                              >
                                View Sub
                                <ChevronRight className="w-3 h-3 ml-2" />
                              </Button>
                              <Button variant="outline" onClick={() => handleEdit(category)} className="h-9" size="icon">
                                <Pencil className="w-3 h-3" />
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => setDeleteId(category.id)}
                                className="h-9 border-red-200 text-red-600 hover:bg-red-50"
                                size="icon"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={(open) => { setShowDialog(open); if (!open) resetForm(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingCategory ? 'Edit Category' : 'Add Category'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Name *</Label>
              <AutoCapitalizeInput
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Slug *</Label>
              <Input
                value={formData.slug}
                onChange={(e) => setFormData({...formData, slug: e.target.value})}
                className="mt-1"
                placeholder="url-friendly-name"
              />
            </div>
            <div>
              <Label>Vehicle Type *</Label>
              <Select value={formData.vehicle_type} onValueChange={(v) => setFormData({...formData, vehicle_type: v})}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="car">Car</SelectItem>
                  <SelectItem value="bike">Bike</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Parent Category (Optional)</Label>
              <Select value={formData.parent_id} onValueChange={(v) => setFormData({...formData, parent_id: v || ''})}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="None - Main Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>None</SelectItem>
                  {categories.filter(c => !c.parent_id && c.vehicle_type === formData.vehicle_type).map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Icon</Label>
              <Select value={formData.icon} onValueChange={(v) => setFormData({...formData, icon: v})}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {iconOptions.map(icon => (
                    <SelectItem key={icon} value={icon}>{icon}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Display Order</Label>
              <Input
                type="number"
                value={formData.display_order}
                onChange={(e) => setFormData({...formData, display_order: e.target.value})}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowDialog(false); resetForm(); }}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={saveMutation.isPending} className="bg-[#003A70]">
              {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure? Products in this category will need reassignment.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate(deleteId)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Unsaved Changes Modal */}
      <AlertDialog open={showUnsavedModal} onOpenChange={setShowUnsavedModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unsaved Changes</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes. Do you want to discard them?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Changes</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDiscard}
              className="bg-red-600 hover:bg-red-700"
            >
              Discard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}