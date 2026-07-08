; ============================================================
; alu.asm  -  Task 3: Mini ALU Simulator
; BIT 4220: Assembly Programming
; A menu-driven ALU simulator for a prepaid billing device.
; Structured across four practical tasks as per the question.
; ============================================================

section .data

    ; ---- Practical Task 1: prompts for reading two numbers ----
    msg1    db "Enter first digit (0-9): "   ; prompt for number A
    len1    equ $ - msg1

    msg2    db "Enter second digit (0-9): "  ; prompt for number B
    len2    equ $ - msg2

    ; ---- Practical Task 2: menu for operations ----
    menu    db 10,"=== ALU Menu ===",10      ; menu header with blank line before it
            db "1. Add",10                   ; option 1
            db "2. Subtract",10              ; option 2
            db "3. Multiply",10              ; option 3
            db "4. Divide",10                ; option 4
            db "5. AND",10                   ; option 5 - bitwise AND
            db "6. OR",10                    ; option 6 - bitwise OR
            db "7. XOR",10                   ; option 7 - bitwise XOR
            db "8. Exit",10                  ; option 8 - quit
            db "Choice: "                    ; input prompt
    menulen equ $ - menu

    resultMsg   db 10,"Result: "             ; printed before showing the answer; leading 10 = newline gap
    resultLen   equ $ - resultMsg

    newline     db 10                        ; standalone newline character for spacing
    newlinelen  equ 1

    ; ---- Practical Task 4: error messages for validation ----
    invalid     db 10,"[ERROR] Invalid choice! Please enter 1-8 only.",10  ; invalid menu selection message
    invalidLen  equ $ - invalid

    invalidex   db "       Valid options: 1=Add 2=Sub 3=Mul 4=Div 5=AND 6=OR 7=XOR 8=Exit",10
    invalidexLen equ $ - invalidex

    divzero     db 10,"[ERROR] Division by zero is not allowed!",10  ; divide-by-zero error
    divzeroLen  equ $ - divzero

    overflow    db 10,"[WARNING] Overflow: result exceeds single digit display.",10  ; overflow warning
    overflowLen equ $ - overflow

section .bss
    choice  resb 2      ; buffer for menu choice input (1 char + newline)
    num1    resb 2      ; buffer for first number input (1 char + newline)
    num2    resb 2      ; buffer for second number input (1 char + newline)
    result  resb 2      ; buffer for result character output

section .text
    global _start

; ============================================================
; PRACTICAL TASK 1 - Read two numbers from keyboard input
; ============================================================
; This section handles reading two single-digit numbers from
; the user using Linux sys_read (syscall 3).
; The numbers are stored as ASCII characters in num1 and num2.
; After reading, each is converted to an integer by subtracting
; the ASCII value of '0' (decimal 48).
; ============================================================

_start:

menu_loop:

    ; ---- display menu (Practical Task 2) ----
    mov eax, 4              ; syscall 4 = sys_write
    mov ebx, 1              ; file descriptor 1 = stdout
    mov ecx, menu           ; address of menu string
    mov edx, menulen        ; length of menu string
    int 0x80                ; kernel call - prints the menu

    ; ---- read menu choice ----
    mov eax, 3              ; syscall 3 = sys_read
    mov ebx, 0              ; file descriptor 0 = stdin (keyboard)
    mov ecx, choice         ; store input in choice buffer
    mov edx, 2              ; read 2 bytes: the digit and the newline
    int 0x80                ; kernel call - waits for user input

    ; ---- check for exit before reading numbers ----
    cmp byte [choice], '8'  ; compare choice with ASCII '8'
    je  exit                ; if user chose 8, jump straight to exit

    ; ---- Practical Task 4: validate menu choice ----
    ; reject anything below '1' or above '7' (and not '8' already handled)
    cmp byte [choice], '1'  ; is choice less than '1'?
    jl  invalid_choice      ; yes - jump to invalid handler
    cmp byte [choice], '7'  ; is choice greater than '7'?
    jg  invalid_choice      ; yes - jump to invalid handler

    ; ---- prompt and read first number ----
    mov eax, 4              ; sys_write
    mov ebx, 1              ; stdout
    mov ecx, msg1           ; "Enter first digit: "
    mov edx, len1
    int 0x80

    mov eax, 3              ; sys_read
    mov ebx, 0              ; stdin
    mov ecx, num1           ; store in num1 buffer
    mov edx, 2              ; 1 digit + newline
    int 0x80

    ; ---- prompt and read second number ----
    mov eax, 4              ; sys_write
    mov ebx, 1              ; stdout
    mov ecx, msg2           ; "Enter second digit: "
    mov edx, len2
    int 0x80

    mov eax, 3              ; sys_read
    mov ebx, 0              ; stdin
    mov ecx, num2           ; store in num2 buffer
    mov edx, 2              ; 1 digit + newline
    int 0x80

    ; ---- convert ASCII to integers ----
    mov al, [num1]          ; load first character e.g. '5' = 0x35
    sub al, '0'             ; subtract 0x30 to get integer 5 - stored in al

    mov bl, [num2]          ; load second character e.g. '3' = 0x33
    sub bl, '0'             ; subtract 0x30 to get integer 3 - stored in bl

; ============================================================
; PRACTICAL TASK 2 - Menu dispatch to arithmetic/logic operations
; ============================================================
; Each cmp checks the stored choice character against an ASCII
; digit. je (jump if equal) routes to the correct operation.
; If no match is found, control falls to invalid_choice.
; ============================================================

    cmp byte [choice], '1'  ; is choice '1' = Add?
    je  addition
    cmp byte [choice], '2'  ; is choice '2' = Subtract?
    je  subtraction
    cmp byte [choice], '3'  ; is choice '3' = Multiply?
    je  multiplication
    cmp byte [choice], '4'  ; is choice '4' = Divide?
    je  division
    cmp byte [choice], '5'  ; is choice '5' = AND?
    je  and_op
    cmp byte [choice], '6'  ; is choice '6' = OR?
    je  or_op
    cmp byte [choice], '7'  ; is choice '7' = XOR?
    je  xor_op

    jmp invalid_choice      ; no match - invalid input

; ------------------------------------------------------------
; ADDITION  (choice 1)
; Instruction: add al, bl
; al = al + bl
; Flags affected: CF (carry), OF (overflow), ZF (zero), SF (sign)
; ------------------------------------------------------------
addition:
    add al, bl              ; perform addition: al = num1 + num2
    jno display             ; jump to display if no overflow (OF=0)
    jmp show_overflow       ; overflow detected - warn before displaying

; ------------------------------------------------------------
; SUBTRACTION  (choice 2)
; Instruction: sub al, bl
; al = al - bl
; SF set if result is negative; CF set if borrow needed
; ------------------------------------------------------------
subtraction:
    sub al, bl              ; perform subtraction: al = num1 - num2
    jmp display

; ------------------------------------------------------------
; MULTIPLICATION  (choice 3)
; Instruction: mul bl
; ax = al * bl  (result goes into the 16-bit ax register)
; OF and CF set if result does not fit in al alone
; ------------------------------------------------------------
multiplication:
    mul bl                  ; unsigned multiply: ax = al * bl
    cmp ax, 9               ; check if result fits in a single digit
    jg  show_overflow       ; if result > 9, warn about overflow
    jmp display

; ------------------------------------------------------------
; DIVISION  (choice 4)
; Instruction: div bl
; al = ax / bl  (quotient in al, remainder in ah)
; Practical Task 4: check for divide-by-zero before executing
; ------------------------------------------------------------
division:
    cmp bl, 0               ; is the divisor zero?
    je  div_zero_error      ; yes - jump to error handler, do NOT divide
    xor ah, ah              ; clear ah before division (ax = 0:al)
    div bl                  ; al = ax / bl
    jmp display

; ------------------------------------------------------------
; BITWISE AND  (choice 5)
; Instruction: and al, bl
; Each bit of al ANDed with same bit of bl: 1 only where BOTH are 1
; Use: isolate status bits in a device register
; Example: 0110 AND 0101 = 0100 (only bit 2 is 1 in both)
; ------------------------------------------------------------
and_op:
    and al, bl              ; bitwise AND
    jmp display

; ------------------------------------------------------------
; BITWISE OR  (choice 6)
; Instruction: or al, bl
; Each bit 1 where EITHER operand has a 1
; Use: set a specific flag without disturbing other bits
; Example: 0110 OR 0101 = 0111
; ------------------------------------------------------------
or_op:
    or  al, bl              ; bitwise OR
    jmp display

; ------------------------------------------------------------
; BITWISE XOR  (choice 7)
; Instruction: xor al, bl
; Each bit 1 only where bits DIFFER between the two operands
; Key property: XOR of any value with itself = 0 (ZF set)
; Use: toggle bits, compute checksum, detect differences
; Example: 0110 XOR 0101 = 0011
; ------------------------------------------------------------
xor_op:
    xor al, bl              ; bitwise XOR
    jmp display

; ============================================================
; PRACTICAL TASK 3 - Flag inspection point
; ============================================================
; After every operation above, the CPU automatically updates:
;   ZF (Zero Flag)    - set if result = 0
;   CF (Carry Flag)   - set if unsigned result caused a carry/borrow
;   OF (Overflow Flag)- set if signed result is out of range
;   SF (Sign Flag)    - set if result is negative (MSB = 1)
;
; GDB commands to inspect flags after any operation:
;   gdb ./alu
;   (gdb) break display
;   (gdb) run
;   (gdb) info registers eax ebx eflags
;   (gdb) print $eflags
;
; Take a screenshot of the GDB output at the 'display' breakpoint
; showing the eflags register value after each test case.
; ============================================================

; ============================================================
; PRACTICAL TASK 4 - Overflow warning display
; Shows warning then still displays the result
; ============================================================
show_overflow:
    push ax                 ; save result before printing warning
    mov eax, 4
    mov ebx, 1
    mov ecx, overflow       ; print "[WARNING] Overflow..."
    mov edx, overflowLen
    int 0x80
    pop ax                  ; restore result
    jmp display             ; still show the result

; ---- DISPLAY RESULT ----
display:
    add al, '0'             ; convert integer back to ASCII character for printing
    mov [result], al        ; store ASCII character in result buffer

    mov eax, 4              ; sys_write
    mov ebx, 1              ; stdout
    mov ecx, resultMsg      ; print "Result: " label
    mov edx, resultLen
    int 0x80

    mov eax, 4              ; sys_write
    mov ebx, 1              ; stdout
    mov ecx, result         ; print the result digit
    mov edx, 1              ; only 1 byte
    int 0x80

    mov eax, 4              ; print a newline after result
    mov ebx, 1
    mov ecx, newline
    mov edx, newlinelen
    int 0x80

    jmp menu_loop           ; return to menu for next operation

; ============================================================
; PRACTICAL TASK 4 - Validation handlers
; ============================================================

; ---- INVALID MENU CHOICE ----
; Triggered when choice < '1' or > '8'
; Prints two lines: the error + a hint showing valid options
invalid_choice:
    mov eax, 4
    mov ebx, 1
    mov ecx, invalid        ; print "[ERROR] Invalid choice! Please enter 1-8 only."
    mov edx, invalidLen
    int 0x80

    mov eax, 4              ; print the second line showing valid options
    mov ebx, 1
    mov ecx, invalidex      ; "       Valid options: 1=Add 2=Sub ..."
    mov edx, invalidexLen
    int 0x80

    jmp menu_loop           ; go back to menu - do not crash

; ---- DIVISION BY ZERO ----
; Triggered before div when bl = 0
div_zero_error:
    mov eax, 4
    mov ebx, 1
    mov ecx, divzero        ; print "[ERROR] Division by zero..."
    mov edx, divzeroLen
    int 0x80
    jmp menu_loop           ; go back to menu - do not crash

; ---- EXIT ----
exit:
    mov eax, 1              ; syscall 1 = sys_exit
    xor ebx, ebx            ; exit code 0 = clean exit
    int 0x80
