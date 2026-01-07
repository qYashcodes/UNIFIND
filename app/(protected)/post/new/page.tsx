"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { postSchema, PostFormData } from "@/lib/validation/post";
import { useAuth } from "@/lib/context/AuthContext";
import { createPost } from "@/lib/firebase/posts";
import { uploadImage } from "@/lib/firebase/storage";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";
import { Loader2, X } from "lucide-react";
import Image from "next/image";

export default function CreatePostPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [isUploading, setIsUploading] = useState(false);

    const form = useForm<PostFormData>({
        resolver: zodResolver(postSchema),
        defaultValues: {
            title: "",
            description: "",
            type: "lost", // Default
            category: "other", // Default
            location: "other", // Default
        },
    });

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            const newPreviews: string[] = [];
            Array.from(files).forEach((file) => {
                const url = URL.createObjectURL(file);
                newPreviews.push(url);
            });
            setImagePreviews(newPreviews);
            // Manually set value for validation
            form.setValue("images", files);
        }
    };

    const onSubmit = async (data: PostFormData) => {
        if (!user) {
            toast.error("You must be logged in to post.");
            return;
        }

        try {
            setIsUploading(true);
            const imageUrls: string[] = [];

            // Upload images first
            if (data.images && data.images.length > 0) {
                for (let i = 0; i < data.images.length; i++) {
                    const file = data.images[i];
                    const path = `posts/${user.uid}/${Date.now()}_${file.name}`;
                    const url = await uploadImage(file, path);
                    imageUrls.push(url);
                }
            }

            const newPostId = await createPost({
                ...data,
                images: imageUrls as any
            }, user);

            toast.success("Post created successfully!");
            router.push(`/item/${newPostId}`);
        } catch (error: any) {
            console.error(error);
            toast.error("Failed to create post.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="container max-w-2xl py-10 mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle>Report Lost or Found Item</CardTitle>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                            {/* Type Selection */}
                            <FormField
                                control={form.control}
                                name="type"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>I...</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select type" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="lost">Lost an item</SelectItem>
                                                <SelectItem value="found">Found an item</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Title */}
                            <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Title</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Blue backpack, iPhone 13, etc." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Description */}
                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Description</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="Provide details like color, brand, distinct marks..."
                                                className="resize-none"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="grid gap-6 md:grid-cols-2">
                                {/* Category */}
                                <FormField
                                    control={form.control}
                                    name="category"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Category</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select category" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="electronics">Electronics</SelectItem>
                                                    <SelectItem value="books">Books & Stationery</SelectItem>
                                                    <SelectItem value="clothing">Clothing</SelectItem>
                                                    <SelectItem value="accessories">Accessories</SelectItem>
                                                    <SelectItem value="ids">IDs & Cards</SelectItem>
                                                    <SelectItem value="keys">Keys</SelectItem>
                                                    <SelectItem value="bags">Bags</SelectItem>
                                                    <SelectItem value="wallets">Wallets</SelectItem>
                                                    <SelectItem value="other">Other</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Location */}
                                <FormField
                                    control={form.control}
                                    name="location"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Location</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Where was it?" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="library">Library</SelectItem>
                                                    <SelectItem value="canteen">Canteen</SelectItem>
                                                    <SelectItem value="block_a">Block A</SelectItem>
                                                    <SelectItem value="block_b">Block B</SelectItem>
                                                    <SelectItem value="block_c">Block C</SelectItem>
                                                    <SelectItem value="sports_ground">Sports Ground</SelectItem>
                                                    <SelectItem value="parking">Parking</SelectItem>
                                                    <SelectItem value="admin_block">Admin Block</SelectItem>
                                                    <SelectItem value="auditorium">Auditorium</SelectItem>
                                                    <SelectItem value="other">Other</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            {/* Image Upload */}
                            <div className="space-y-4">
                                <FormLabel>
                                    Images {form.watch("type") === "lost" ? "(Optional)" : "(Required)"}
                                </FormLabel>
                                <Input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleImageChange}
                                    className="cursor-pointer"
                                />
                                {form.formState.errors.images && (
                                    <p className="text-sm font-medium text-destructive">{form.formState.errors.images.message as string}</p>
                                )}

                                {/* Previews */}
                                {imagePreviews.length > 0 && (
                                    <div className="grid grid-cols-3 gap-4 mt-4">
                                        {imagePreviews.map((url, index) => (
                                            <div key={index} className="relative aspect-square">
                                                <Image
                                                    src={url}
                                                    alt={`Preview ${index}`}
                                                    fill
                                                    className="object-cover rounded-md border"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <Button type="submit" className="w-full" disabled={isUploading || form.formState.isSubmitting}>
                                {isUploading ? (
                                    <>
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                        Publishing...
                                    </>
                                ) : (
                                    "Post Item"
                                )}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    );
}
