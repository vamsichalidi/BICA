import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, ArrowLeft, Loader2, Folder, ChevronRight, GripVertical, Check } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AutoCapitalizeInput from '@/components/admin/AutoCapitalizeInput';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import AdminLayout from '@/components/admin/AdminLayout';

const iconOptions = ['Disc', 'Battery', 'Cog', 'Wind', 'Lightbulb', 'Droplet', 'ThermometerSun', 'Car', 'Radio', 'Wrench', 'Shield', 'Gauge', 'Snowflake', 'Sparkles', 'Luggage', 'Tag'];

export default function AdminSubCategories() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [orderedCategories, setOrderedCategories] = useState([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);
  
  const urlParams = new URLSearchParams(window.location.search);
  const parentId = urlParams.get('parentId');

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    icon: 'Cog',
    vehicle_type: 'car',
    display_order: 0,
  });

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: () => base44.entities.Category.list(),
  });

  const parentCategory = categories.find(c => c.id === parentId);
  const subCategories = categories.filter(c => c.parent_id === parentId);

  useEffect(() => {
    const sorted = [...subCategories].sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    setOrderedCategories(sorted);
  }, [subCategories]);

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
      return base44.entities.Category.create({
        ...data,
        parent_id: parentId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
      setShowDialog(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Category.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCategories'] });
      setDeleteId(null);
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      icon: 'Cog',
      vehicle_type: parentCategory?.vehicle_type || 'car',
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
      display_order: category.display_order || 0,
    });
    setShowDialog(true);
  };

  const handleSubmit = () => {
    const dataToSave = {
      ...formData,
      display_order: parseInt(formData.display_order) || 0,
    };
    saveMutation.mutate(dataToSave);
  };

  const handleOpenDialog = () => {
    resetForm();
    setShowDialog(true);
  };

  const handleDragEnd = (result) => {
    const { source, destination } = result;
    if (!destination || source.index === destination.index) return;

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

  const handleNavigateBack = () => {
    if (hasChanges) {
      setPendingNavigation(createPageUrl('AdminCategories'));
      setShowUnsavedModal(true);
    } else {
      navigate(createPageUrl('AdminCategories'));
    }
  };

  const handleConfirmDiscard = () => {
    setShowUnsavedModal(false);
    setHasChanges(false);
    if (pendingNavigation) {
      navigate(pendingNavigation);
    }
  };

  if (!parentId || !parentCategory) {
    return (
      <AdminLayout currentPage="AdminCategories">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6">
          <Button onClick={() => navigate(createPageUrl('AdminCategories'))} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Categories
          </Button>
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-[#6B6B6B]">Invalid parent category</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout currentPage="AdminCategories">
      <header className="bg-white border-b border-gray-200 p-6 lg:p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={handleNavigateBack}
              className="text-[#003A70] hover:bg-gray-100 p-2 rounded-lg"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-[#1A1A1A]">
                {parentCategory.name} - Subcategories
              </h1>
              <p className="text-[#6B6B6B] text-sm mt-1">Manage level 2 categories</p>
            </div>
          </div>
          <Button onClick={handleOpenDialog} className="bg-[#003A70] hover:bg-[#002855]">
            <Plus className="w-4 h-4 mr-2" />
            Add Subcategory
          </Button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#1A1A1A]">Items ({orderedCategories.length})</h3>
              {hasChanges && (
                <Button onClick={handleSaveOrder} disabled={saveReorderMutation.isPending} className="bg-green-600 hover:bg-green-700">
                  <Check className="w-4 h-4 mr-2" />
                  {saveReorderMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              )}
            </div>
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="subcategories">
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
                            <div className="flex items-start gap-3 mb-3">
                              <div {...provided.dragHandleProps} className="cursor-grab active:cursor-grabbing">
                                <GripVertical className="w-5 h-5 text-[#6B6B6B] hover:text-[#003A70]" />
                              </div>
                              <div className="w-10 h-10 rounded-lg bg-[#003A70]/10 flex items-center justify-center shrink-0">
                                <Folder className="w-5 h-5 text-[#003A70]" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-[#1A1A1A] truncate">{category.name}</h3>
                                <p className="text-xs text-[#6B6B6B] truncate">{category.slug}</p>
                                <p className="text-xs text-[#6B6B6B] mt-1">Parent: {parentCategory.name}</p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                onClick={() => navigate(createPageUrl('AdminSubCategory1') + `?parentId=${category.id}`)} 
                                className="flex-1 h-9 text-sm"
                              >
                                View Items
                                <ChevronRight className="w-3 h-3 ml-1" />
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
            {orderedCategories.length === 0 && (
              <div className="bg-white rounded-xl p-8 text-center border border-gray-200">
                <Folder className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-[#6B6B6B]">No subcategories yet</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={(open) => { setShowDialog(open); if (!open) resetForm(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingCategory ? 'Edit Subcategory' : 'Add Subcategory'}</DialogTitle>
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
            <AlertDialogTitle>Delete Subcategory</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure? This cannot be undone.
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