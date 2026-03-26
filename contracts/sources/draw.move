module lucky_draw::draw {
    use std::string::{Self, String};
    use one::event;

    public struct Draw has key {
        id: object::UID,
        organizer: address,
        title: String,
        entries: vector<address>,
        winner: address,
        drawn: bool,
        epoch: u64,
    }

    public struct DrawCreated has copy, drop {
        draw_id: address,
        organizer: address,
        title: String,
        epoch: u64,
    }

    public struct EntryAdded has copy, drop {
        draw_id: address,
        participant: address,
        epoch: u64,
    }

    public struct WinnerSelected has copy, drop {
        draw_id: address,
        winner: address,
        epoch: u64,
    }

    const E_NOT_ORGANIZER: u64 = 0;
    const E_ALREADY_DRAWN: u64 = 1;
    const E_NO_ENTRIES: u64 = 2;
    const E_ALREADY_ENTERED: u64 = 3;

    public fun create_draw(raw_title: vector<u8>, ctx: &mut TxContext) {
        let organizer = ctx.sender();
        let epoch = ctx.epoch();
        let id_obj = object::new(ctx);
        let draw_id = object::uid_to_address(&id_obj);
        let title = string::utf8(raw_title);

        event::emit(DrawCreated { draw_id, organizer, title, epoch });

        transfer::share_object(Draw {
            id: id_obj,
            organizer,
            title,
            entries: vector::empty(),
            winner: @0x0,
            drawn: false,
            epoch,
        });
    }

    public fun enter(draw: &mut Draw, ctx: &mut TxContext) {
        assert!(!draw.drawn, E_ALREADY_DRAWN);
        let participant = ctx.sender();
        let len = vector::length(&draw.entries);
        let mut i = 0;
        while (i < len) {
            assert!(*vector::borrow(&draw.entries, i) != participant, E_ALREADY_ENTERED);
            i = i + 1;
        };
        vector::push_back(&mut draw.entries, participant);
        event::emit(EntryAdded { draw_id: object::uid_to_address(&draw.id), participant, epoch: ctx.epoch() });
    }

    public fun pick_winner(draw: &mut Draw, ctx: &mut TxContext) {
        assert!(draw.organizer == ctx.sender(), E_NOT_ORGANIZER);
        assert!(!draw.drawn, E_ALREADY_DRAWN);
        let n = vector::length(&draw.entries);
        assert!(n > 0, E_NO_ENTRIES);

        // Pseudo-random: hash of epoch + entry count
        let idx = (ctx.epoch() + n) % n;
        draw.winner = *vector::borrow(&draw.entries, idx);
        draw.drawn = true;

        event::emit(WinnerSelected { draw_id: object::uid_to_address(&draw.id), winner: draw.winner, epoch: ctx.epoch() });
    }

    public fun organizer(d: &Draw): address { d.organizer }
    public fun title(d: &Draw): &String { &d.title }
    public fun entries(d: &Draw): &vector<address> { &d.entries }
    public fun winner(d: &Draw): address { d.winner }
    public fun drawn(d: &Draw): bool { d.drawn }
}
