import { Link, useForm } from '@inertiajs/react';
import { useId } from 'react';
import type { FormEvent } from 'react';
import { store } from '@/actions/App/Http/Controllers/Auth/RegisteredUserController';
import AuthLayout from '@/layouts/auth-layout';
import {
    errorTextClassName,
    inputClassName,
    labelClassName,
    primaryButtonClassName,
    textLinkClassName,
} from '@/lib/styles';
import { cn } from '@/lib/utils';
import { login } from '@/routes';

export default function Register() {
    const nameId = useId();
    const emailId = useId();
    const passwordId = useId();
    const passwordConfirmationId = useId();
    const nameErrorId = useId();
    const emailErrorId = useId();
    const passwordErrorId = useId();

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post(store.url(), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    }

    return (
        <AuthLayout
            title="Create your account"
            description="Start your Daybook and keep your journal, tasks, and habits together."
            footer={
                <>
                    Already have an account?{' '}
                    <Link href={login()} className={textLinkClassName}>
                        Sign in
                    </Link>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={nameId} className={labelClassName}>
                        Full name
                    </label>
                    <input
                        id={nameId}
                        name="name"
                        type="text"
                        autoComplete="name"
                        autoFocus
                        required
                        value={data.name}
                        onChange={(event) =>
                            setData('name', event.target.value)
                        }
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? nameErrorId : undefined}
                        className={inputClassName}
                    />
                    {errors.name && (
                        <p
                            id={nameErrorId}
                            role="alert"
                            className={errorTextClassName}
                        >
                            {errors.name}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor={emailId} className={labelClassName}>
                        Email address
                    </label>
                    <input
                        id={emailId}
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={data.email}
                        onChange={(event) =>
                            setData('email', event.target.value)
                        }
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                            errors.email ? emailErrorId : undefined
                        }
                        className={inputClassName}
                    />
                    {errors.email && (
                        <p
                            id={emailErrorId}
                            role="alert"
                            className={errorTextClassName}
                        >
                            {errors.email}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor={passwordId} className={labelClassName}>
                        Password
                    </label>
                    <input
                        id={passwordId}
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        required
                        value={data.password}
                        onChange={(event) =>
                            setData('password', event.target.value)
                        }
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={
                            errors.password ? passwordErrorId : undefined
                        }
                        className={inputClassName}
                    />
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                        Use at least 8 characters.
                    </p>
                    {errors.password && (
                        <p
                            id={passwordErrorId}
                            role="alert"
                            className={errorTextClassName}
                        >
                            {errors.password}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-1.5">
                    <label
                        htmlFor={passwordConfirmationId}
                        className={labelClassName}
                    >
                        Confirm password
                    </label>
                    <input
                        id={passwordConfirmationId}
                        name="password_confirmation"
                        type="password"
                        autoComplete="new-password"
                        required
                        value={data.password_confirmation}
                        onChange={(event) =>
                            setData('password_confirmation', event.target.value)
                        }
                        className={inputClassName}
                    />
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className={cn(primaryButtonClassName, 'w-full')}
                >
                    {processing ? 'Creating account…' : 'Create account'}
                </button>
            </form>
        </AuthLayout>
    );
}
