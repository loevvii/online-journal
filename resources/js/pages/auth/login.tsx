import { Link, useForm } from '@inertiajs/react';
import { useId } from 'react';
import type { FormEvent } from 'react';
import { store } from '@/actions/App/Http/Controllers/Auth/AuthenticatedSessionController';
import AuthLayout from '@/layouts/auth-layout';
import {
    errorTextClassName,
    inputClassName,
    labelClassName,
    primaryButtonClassName,
    textLinkClassName,
} from '@/lib/styles';
import { cn } from '@/lib/utils';
import { register } from '@/routes';

export default function Login() {
    const emailId = useId();
    const passwordId = useId();
    const emailErrorId = useId();
    const passwordErrorId = useId();

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        post(store.url(), {
            onFinish: () => reset('password'),
        });
    }

    return (
        <AuthLayout
            title="Welcome back"
            description="Sign in to your day2day and pick up where you left off."
            footer={
                <>
                    New to day2day?{' '}
                    <Link href={register()} className={textLinkClassName}>
                        Create an account
                    </Link>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={emailId} className={labelClassName}>
                        Email address
                    </label>
                    <input
                        id={emailId}
                        name="email"
                        type="email"
                        autoComplete="email"
                        autoFocus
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
                        autoComplete="current-password"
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

                <label className="flex min-h-10 w-fit cursor-pointer items-center gap-2 text-sm text-stone-600 dark:text-stone-400">
                    <input
                        type="checkbox"
                        name="remember"
                        checked={data.remember}
                        onChange={(event) =>
                            setData('remember', event.target.checked)
                        }
                        className="size-4 rounded border-stone-300 accent-stone-900 dark:border-stone-600 dark:accent-stone-100"
                    />
                    <span>Remember me</span>
                </label>

                <button
                    type="submit"
                    disabled={processing}
                    className={cn(primaryButtonClassName, 'w-full')}
                >
                    {processing ? 'Signing in…' : 'Sign in'}
                </button>
            </form>
        </AuthLayout>
    );
}
